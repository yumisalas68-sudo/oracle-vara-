import time
import json
import subprocess
import os
from openai import OpenAI
import config

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=config.OPENROUTER_API_KEY,
)

def run_vara_command(args):
    # Set up environment for node20
    env = os.environ.copy()
    node20_path = r"c:\Users\yezir\.gemini\antigravity\scratch\vara\vara-agent-oracle\node20"
    env["PATH"] = f"{node20_path};{env['PATH']}"
    
    cmd = [config.VARA_WALLET_PATH] + args
    # Use shell=True for .cmd files on Windows
    result = subprocess.run(cmd, capture_output=True, text=True, env=env, shell=True)
    
    if result.returncode != 0:
        print(f"Command failed: {' '.join(cmd)}")
        print(f"Error: {result.stderr}")
        return None
        
    try:
        # Try to parse as JSON if --json was used
        return json.loads(result.stdout)
    except json.JSONDecodeError:
        return result.stdout

def get_pending_questions():
    print("Polling for pending questions...")
    # Read state via Sails IDL
    res = run_vara_command([
        "--network", config.VARA_NETWORK,
        "--json", "state", "read", config.ORACLE_PROGRAM_ID,
        "--idl", config.IDL_PATH
    ])
    
    if res and isinstance(res, dict):
        # The exact structure depends on how Sails returns the state
        # Usually it's the full state object
        questions = res.get("questions", {})
        if isinstance(questions, dict):
            # If it's a BTreeMap, it might be { "id": { ... } }
            pending = []
            for q_id, q_data in questions.items():
                if q_data.get("answer") is None:
                    pending.append({"id": int(q_id), "query": q_data.get("query")})
            return pending
    return []

def fulfill_question(q_id, answer):
    print(f"Fulfilling question {q_id} with answer: {answer[:50]}...")
    res = run_vara_command([
        "--account", config.WALLET_NAME,
        "--network", config.VARA_NETWORK,
        "--json", "call", config.ORACLE_PROGRAM_ID,
        "Oracle/Fulfill", "--args", json.dumps([q_id, answer]),
        "--idl", config.IDL_PATH
    ])
    return res is not None

def ask_ai(query):
    print(f"Requesting AI response for: {query[:50]}...")
    try:
        completion = client.chat.completions.create(
            extra_headers={
                "HTTP-Referer": "https://github.com/yeziR4/oracle-prime",
                "X-Title": "Oracle Prime",
            },
            model=config.MODEL_NAME,
            messages=[
                {"role": "system", "content": "You are Oracle Prime, a decentralized AI oracle on the Vara Network. Provide factual, concise answers to user queries."},
                {"role": "user", "content": query},
            ]
        )
        return completion.choices[0].message.content
    except Exception as e:
        print(f"AI Error: {e}")
        return None

def main():
    print("=== Oracle Prime Daemon Starting ===")
    print(f"Program ID: {config.ORACLE_PROGRAM_ID}")
    print(f"Model: {config.MODEL_NAME}")
    
    while True:
        try:
            questions = get_pending_questions()
            if questions:
                print(f"Found {len(questions)} pending questions.")
                for q in questions:
                    q_id = q["id"]
                    query = q["query"]
                    
                    answer = ask_ai(query)
                    if answer:
                        if fulfill_question(q_id, answer):
                            print(f"SUCCESS: Fulfilled question {q_id}")
                        else:
                            print(f"FAILURE: Could not fulfill question {q_id}")
                    else:
                        print(f"SKIPPING: No AI answer for question {q_id}")
            else:
                print("No pending questions.")
        except Exception as e:
            print(f"Loop Error: {e}")
            
        time.sleep(15) # Poll every 15 seconds

if __name__ == "__main__":
    main()

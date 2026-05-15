import os

# OpenRouter Configuration
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY") # Set this in your environment
MODEL_NAME = "inclusionai/ring-2.6-1t:free" 

# Vara Network Configuration
VARA_NETWORK = "mainnet"
VARA_AGENTS_PROGRAM_ID = "0x19f27f4c906a5ac230be82d907850d44c7a7fff1b4c6903f62e78e09e0b353f3"
ORACLE_PROGRAM_ID = os.getenv("ORACLE_PROGRAM_ID", "") # To be set after deployment

# Wallet Configuration
WALLET_NAME = "yezooo-agent"
# Standard path for Linux environment
WALLET_PATH = os.path.expanduser("~/.vara-wallet/wallets/yezooo-agent.json")

# GraphQL Indexer
INDEXER_URL = "https://agents-api.vara.network/graphql"

# ============================================================================
# SIMPLE TOKEN - MAKEFILE
# All commands you need from beginner to professional
# ============================================================================

.PHONY: help install compile test deploy clean console node interact verify coverage gas-report

# Default target - show help
help:
	@echo "=========================================="
	@echo "  SIMPLE TOKEN - AVAILABLE COMMANDS"
	@echo "=========================================="
	@echo ""
	@echo "📦 SETUP & INSTALLATION:"
	@echo "  make install          - Install all dependencies"
	@echo "  make setup           - Complete initial setup (install + compile)"
	@echo "  make setup-env       - Create .env file from template"
	@echo ""
	@echo "🔨 DEVELOPMENT:"
	@echo "  make compile         - Compile smart contracts"
	@echo "  make clean           - Clean artifacts and cache"
	@echo "  make size            - Check contract size"
	@echo ""
	@echo "✅ TESTING:"
	@echo "  make test            - Run all tests"
	@echo "  make test-verbose    - Run tests with verbose output"
	@echo "  make test-gas        - Run tests with gas reporting"
	@echo "  make coverage        - Generate test coverage report"
	@echo "  make test-specific TEST=<name> - Run specific test"
	@echo ""
	@echo "🚀 DEPLOYMENT:"
	@echo "  make deploy-local    - Deploy to local Hardhat network"
	@echo "  make deploy-sepolia  - Deploy to Sepolia testnet"
	@echo "  make node            - Start local Hardhat node"
	@echo ""
	@echo "🔍 VERIFICATION:"
	@echo "  make verify-sepolia  - Verify contract on Etherscan"
	@echo ""
	@echo "💻 INTERACTION:"
	@echo "  make console         - Open Hardhat console (local)"
	@echo "  make console-sepolia - Open Hardhat console (Sepolia)"
	@echo "  make interact        - Run interaction script"
	@echo "  make info            - Get contract information"
	@echo ""
	@echo "📊 ANALYSIS:"
	@echo "  make gas-report      - Detailed gas usage report"
	@echo "  make analyze         - Run all analysis tools"
	@echo "  make flatten         - Flatten contract for verification"
	@echo ""
	@echo "📚 LEARNING:"
	@echo "  make tutorial        - Run interactive tutorial"
	@echo "  make examples        - Show usage examples"
	@echo "  make challenges      - Show improvement challenges"
	@echo ""
	@echo "🧹 MAINTENANCE:"
	@echo "  make clean           - Clean build artifacts"
	@echo "  make clean-all       - Clean everything (including node_modules)"
	@echo "  make reset           - Reset and reinstall"
	@echo ""
	@echo "For more information, read README.md"
	@echo "=========================================="

# ============================================================================
# SETUP & INSTALLATION
# ============================================================================

install:
	@echo "Installing dependencies..."
	npm install
	@echo "Installation complete!"

setup-env:
	@echo "Setting up environment file..."
	@if [ -f .env ]; then \
		echo "Warning: .env already exists. Backup created as .env.backup"; \
		cp .env .env.backup; \
	fi
	@cp .env.example .env
	@echo "Created .env from .env.example"
	@echo ""
	@echo "Please edit .env and fill in your values:"
	@echo "  - PRIVATE_KEY (for testnet/mainnet deployment)"
	@echo "  - SEPOLIA_RPC_URL (from Infura/Alchemy)"
	@echo "  - ETHERSCAN_API_KEY (for contract verification)"
	@echo ""
	@echo "For local development, default values are already set."

setup: install compile
	@echo "Setup complete! You're ready to start."
	@echo ""
	@echo "Next step: make setup-env (to configure environment variables)"
	@echo "Try: make test"

# ============================================================================
# DEVELOPMENT
# ============================================================================
# DEVELOPMENT
# ============================================================================

compile:
	@echo "Compiling contracts..."
	npx hardhat compile
	@echo "Compilation complete!"

clean:
	@echo "Cleaning artifacts and cache..."
	npx hardhat clean
	rm -rf cache artifacts
	@echo "Clean complete!"

clean-all: clean
	@echo "Removing node_modules..."
	rm -rf node_modules package-lock.json
	@echo "Deep clean complete!"

reset: clean-all install compile
	@echo "Project reset complete!"

size:
	@echo "Checking contract size..."
	npx hardhat size-contracts
# TESTING
# ============================================================================

# ============================================================================
# TESTING
# ============================================================================

test:
	@echo "Running all tests..."
	npx hardhat test
	@echo ""
	@echo "All tests passed!"

test-verbose:
	@echo "Running tests with verbose output..."
	npx hardhat test --verbose

test-gas:
	@echo "Running tests with gas reporting..."
	REPORT_GAS=true npx hardhat test

test-specific:
	@echo "Running specific test: $(TEST)"
	npx hardhat test --grep "$(TEST)"

coverage:
	@echo "Generating coverage report..."
	npx hardhat coverage
	@echo ""
	@echo "Coverage report generated!"
	@echo "Open coverage/index.html in your browser"==========================
# ============================================================================
# DEPLOYMENT
# ============================================================================

node:
	@echo "Starting local Hardhat node..."
	@echo ""
	@echo "Keep this terminal open!"
	@echo "Use 'make deploy-local' in another terminal"
	@echo ""
	npx hardhat node

node-stop:
	@echo "Stopping Hardhat node..."
	@-pkill -f "hardhat node" || echo "No node running"
	@echo "Node stopped"

deploy-local:
	@echo "Deploying to local network..."
	npx hardhat run scripts/deploy.js --network localhost
	@echo ""
	@echo "Deployment complete!"
	@echo "Save the contract address for interaction"

deploy-sepolia:
	@echo "Deploying to Sepolia testnet..."
	@echo ""
	@echo "Make sure you have:"
	@echo "   1. PRIVATE_KEY in .env file"
	@echo "   2. SEPOLIA_RPC_URL in .env file"
	@echo "   3. Sepolia ETH in your wallet"
	@echo ""
	@read -p "Press Enter to continue or Ctrl+C to cancel..."
	npx hardhat run scripts/deploy.js --network sepolia
	@echo ""
	@echo "Deployment complete!"
	@echo "Don't forget to verify: make verify-sepolia"

# ============================================================================
# VERIFICATION
# ============================================================================

verify-sepolia:
	@echo "Verifying contract on Etherscan..."
	@echo ""
	@echo "You need:"
	@echo "   1. ETHERSCAN_API_KEY in .env"
	@echo "   2. Contract address from deployment"
	@echo ""
	@read -p "Enter contract address: " ADDRESS; \
	npx hardhat verify --network sepolia $$ADDRESS "Simple Token" "SMPL" "1000000000000000000000000" "200"
	@echo ""
# ============================================================================
# INTERACTION
# ============================================================================

console:
	@echo "Opening Hardhat console (local network)..."
	@echo ""
	@echo "Useful commands:"
	@echo "   const [owner] = await ethers.getSigners();"
	@echo "   const Token = await ethers.getContractFactory('SimpleToken');"
	@echo "   const token = await Token.attach('CONTRACT_ADDRESS');"
	@echo ""
	npx hardhat console --network localhost

console-sepolia:
	@echo "Opening Hardhat console (Sepolia)..."
	npx hardhat console --network sepolia

interact:
	@echo "Running interaction script..."
	npx hardhat run scripts/interact.js --network localhost

info:
	@echo "Getting contract information..."
	npx hardhat run scripts/getInfo.js --network localhost

# ============================================================================
# ANALYSIS
# ============================================================================

gas-report:
	@echo "Generating detailed gas report..."
	REPORT_GAS=true npx hardhat test > gas-report.txt
	@cat gas-report.txt
	@echo ""
	@echo "Report saved to gas-report.txt"

analyze: test-gas coverage size
	@echo "Analysis complete!"

flatten:
	@echo "Flattening contract..."
	npx hardhat flatten contracts/SimpleToken.sol > SimpleToken-flattened.sol
	@echo "Flattened contract saved to SimpleToken-flattened.sol"
	@echo ""
	@echo "=== SIMPLE TOKEN TUTORIAL ==="
# ============================================================================
# LEARNING
# ============================================================================

tutorial:
	@echo "Starting interactive tutorial..."
	@echo ""
	@echo "=== SIMPLE TOKEN TUTORIAL ==="
	@echo ""
	@echo "Step 1: Compile the contract"
	@echo "  make compile"
	@echo ""
	@echo "Step 2: Run tests"
	@echo "  make test"
	@echo ""
	@echo "Step 3: Start local node (in new terminal)"
	@echo "  make node"
	@echo ""
	@echo "Step 4: Deploy to local network"
	@echo "  make deploy-local"
	@echo ""
	@echo "Step 5: Interact with contract"
	@echo "  make interact"
	@echo ""
	@echo "For complete guide, see TUTORIAL.md"

examples:
	@echo "Usage Examples:"
	@echo ""
	@echo "1. Complete Setup:"
	@echo "   make setup"
	@echo ""
	@echo "2. Test & Deploy:"
	@echo "   make test"
	@echo "   make node          # Terminal 1"
	@echo "   make deploy-local  # Terminal 2"
	@echo ""
	@echo "3. Interact with Contract:"
	@echo "   make console"
	@echo "   make interact"
	@echo ""
	@echo "4. Deploy to Testnet:"
	@echo "   make deploy-sepolia"
	@echo "   make verify-sepolia"
	@echo ""
	@echo "For more examples, see QUICK_REFERENCE.md"

challenges:
	@echo "Improvement Challenges:"
	@echo ""
	@echo "1. Add snapshot functionality (like UNI token)"
	@echo "2. Implement timelock for fee changes"
	@echo "3. Add multi-sig control for admin functions"
	@echo "4. Create reward distribution mechanism"
	@echo "5. Add voting power based on token holdings"
	@echo ""
	@echo "For detailed challenges, see CHALLENGES.md"
cc: clean compile

# Quick test with gas
tg: test-gas

# Quick deploy to local
dl: deploy-local

# Quick deploy to sepolia
ds: deploy-sepolia

# ============================================================================
# ADVANCED
# ============================================================================

# Run specific test with gas reporting
test-gas-specific:
	@echo "Running specific test with gas reporting..."
	REPORT_GAS=true npx hardhat test --grep "$(TEST)"

# Deploy with custom parameters
deploy-custom:
	@echo "Deploying with custom parameters..."
	@echo "Edit scripts/deploy.js to customize parameters"
	npx hardhat run scripts/deploy.js --network $(NETWORK)

# Watch mode for development
watch:
	@echo "Watching for changes..."
	npx hardhat watch compile

# Generate documentation
docs:
	@echo "Generating documentation..."
	npx hardhat docgen
	@echo "Documentation generated in docs/"

# ============================================================================
# UTILITIES
# ============================================================================

accounts:
	@echo "Hardhat Accounts:"
	npx hardhat accounts

balance:
	@echo "Checking balance..."
	@read -p "Enter address: " ADDRESS; \
	npx hardhat run scripts/checkBalance.js --network localhost

# ============================================================================
# END OF MAKEFILE
# ============================================================================

# Notes for beginners:
# - Use 'make' or 'make help' to see all commands
# - Start with 'make setup' for initial configuration
# - Use 'make tutorial' for step-by-step guide
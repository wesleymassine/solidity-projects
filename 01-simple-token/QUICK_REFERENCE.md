# ⚡ Quick Reference Guide - SimpleToken

Complete command reference from zero to professional.

---

## 📋 Table of Contents

1. [First Time Setup](#first-time-setup)
2. [Daily Development](#daily-development)
3. [Testing Commands](#testing-commands)
4. [Deployment Commands](#deployment-commands)
5. [Interaction Commands](#interaction-commands)
6. [Useful Snippets](#useful-snippets)
7. [Troubleshooting](#troubleshooting)

---

## 🚀 First Time Setup

### Complete Setup (5 minutes)

```bash
# 1. Navigate to project
cd .../solidity-projects/01-simple-token

# 2. Install dependencies
make install
# or: npm install

# 3. Compile contracts
make compile
# or: npx hardhat compile

# 4. Run tests to verify everything works
make test
# or: npx hardhat test
```

### What You Should See

```
✔ Should set the correct token name and symbol
✔ Should mint initial supply to deployer
...
47 passing (2s)
```

---

## 💻 Daily Development

### Quick Commands

```bash
# Compile after making changes
make compile

# Run all tests
make test

# Clean and recompile
make clean compile

# Run tests with gas reporting
make test-gas
```

### Development Workflow

```bash
# 1. Make changes to SimpleToken.sol
vim contracts/SimpleToken.sol

# 2. Compile
make compile

# 3. Test
make test

# 4. Check gas usage
make test-gas
```

---

## ✅ Testing Commands

### Basic Testing

```bash
# Run all tests
npx hardhat test

# Run with verbose output
npx hardhat test --verbose

# Run specific test
npx hardhat test --grep "transfer"

# Run with gas reporting
REPORT_GAS=true npx hardhat test
```

### Using Makefile

```bash
# All tests
make test

# Verbose
make test-verbose

# Specific test
make test-specific TEST="transfer"

# Gas report
make test-gas

# Coverage report
make coverage
```

### Coverage Analysis

```bash
# Generate coverage
make coverage

# Open coverage report
open coverage/index.html
```

---

## 🚀 Deployment Commands

### Local Network Deployment

#### Terminal 1: Start Node

```bash
# Start local Hardhat network
make node

# You'll see 20 test accounts with 10,000 ETH each
# Keep this terminal open!
```

#### Terminal 2: Deploy

```bash
# Deploy to local network
make deploy-local

# Save the contract address from output
# Example: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Sepolia Testnet Deployment

#### Prerequisites

```bash
# 1. Create .env file
touch .env

# 2. Add your keys (NEVER commit this file!)
echo "PRIVATE_KEY=your_private_key_here" >> .env
echo "SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY" >> .env
echo "ETHERSCAN_API_KEY=your_etherscan_key" >> .env
```

#### Deploy

```bash
# Deploy to Sepolia
make deploy-sepolia

# Verify on Etherscan
make verify-sepolia
# Enter contract address when prompted
```

---

## 💬 Interaction Commands

### Using Hardhat Console

```bash
# Open console (local network)
make console

# Open console (Sepolia)
make console-sepolia
```

### Console Commands

#### Get Contract Instance

```javascript
// Get signers
const [owner, user1, user2] = await ethers.getSigners();

// Get contract factory
const SimpleToken = await ethers.getContractFactory("SimpleToken");

// Attach to deployed contract
const token = await SimpleToken.attach("CONTRACT_ADDRESS");

// Alternative: Get contract at address
const token = await ethers.getContractAt("SimpleToken", "CONTRACT_ADDRESS");
```

#### Read Contract Data

```javascript
// Get token info
await token.name();        // "Simple Token"
await token.symbol();      // "SMPL"
await token.totalSupply(); // 1000000000000000000000000 (1M tokens)

// Check balances
await token.balanceOf(owner.address);

// Check fee percentage
await token.feePercent(); // 200 (2%)

// Check if whitelisted
await token.isWhitelisted(owner.address); // true

// Get all info at once
await token.getContractInfo();

// Calculate fee for amount
await token.calculateFee(ethers.parseEther("100"));
```

#### Write Operations

```javascript
// Transfer tokens (owner is whitelisted, no fee)
await token.transfer(user1.address, ethers.parseEther("1000"));

// Transfer from non-whitelisted (with fee)
await token.connect(user1).transfer(user2.address, ethers.parseEther("100"));

// Add to whitelist
await token.addToWhitelist(user1.address);

// Remove from whitelist
await token.removeFromWhitelist(user1.address);

// Change fee percentage
await token.setFeePercent(300); // Change to 3%

// Set max transaction amount
await token.setMaxTransactionAmount(ethers.parseEther("10000"));

// Pause transfers
await token.pause();

// Unpause transfers
await token.unpause();
```

#### Check Transaction Results

```javascript
// Transfer and get receipt
const tx = await token.transfer(user1.address, ethers.parseEther("100"));
const receipt = await tx.wait();

console.log("Gas used:", receipt.gasUsed.toString());
console.log("Block:", receipt.blockNumber);

// Get events from receipt
const events = receipt.logs;
```

---

## 📝 Useful Snippets

### Complete Transfer Example

```javascript
// In Hardhat console
const [owner, user1, user2] = await ethers.getSigners();
const token = await ethers.getContractAt("SimpleToken", "CONTRACT_ADDRESS");

// Remove owner from whitelist to see fees
await token.removeFromWhitelist(owner.address);

// Transfer 1000 tokens
const amount = ethers.parseEther("1000");
const tx = await token.transfer(user1.address, amount);
await tx.wait();

// Check balances
const user1Balance = await token.balanceOf(user1.address);
console.log("User1 received:", ethers.formatEther(user1Balance));
// Should be 980 tokens (1000 - 2% fee)

// Check total fees burned
const feesBurned = await token.totalFeesBurned();
console.log("Total fees burned:", ethers.formatEther(feesBurned));
// Should be 20 tokens
```

### Batch Operations Example

```javascript
// Transfer to multiple users
const recipients = [user1.address, user2.address, user3.address];
const amount = ethers.parseEther("100");

for (const recipient of recipients) {
  await token.transfer(recipient, amount);
}

// Check all balances
for (const recipient of recipients) {
  const balance = await token.balanceOf(recipient);
  console.log(recipient, ":", ethers.formatEther(balance));
}
```

### Test Fee Calculation

```javascript
// Calculate fee for 1000 tokens
const amount = ethers.parseEther("1000");
const [fee, amountAfterFee] = await token.calculateFee(amount);

console.log("Amount:", ethers.formatEther(amount));
console.log("Fee (2%):", ethers.formatEther(fee));
console.log("Recipient gets:", ethers.formatEther(amountAfterFee));

// Output:
// Amount: 1000.0
// Fee (2%): 20.0
// Recipient gets: 980.0
```

### Check Contract State

```javascript
// Get complete contract information
const info = await token.getContractInfo();

console.log("Name:", info.name_);
console.log("Symbol:", info.symbol_);
console.log("Total Supply:", ethers.formatEther(info.totalSupply_));
console.log("Fee Percent:", info.feePercent_);
console.log("Max Tx Amount:", ethers.formatEther(info.maxTxAmount));
console.log("Total Burned:", ethers.formatEther(info.totalBurned));
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. "Module not found" Error

```bash
# Reinstall dependencies
make clean-all
make install
```

#### 2. "Insufficient funds" Error

```bash
# For local network: restart the node
# Terminal 1
make node

# For Sepolia: get test ETH from faucet
# Visit: https://sepoliafaucet.com/
```

#### 3. Compilation Errors

```bash
# Clear cache and recompile
make clean
make compile

# Or manually
rm -rf artifacts cache
npx hardhat compile
```

#### 4. Test Failures

```bash
# Clean and test
make clean compile test

# Run verbose to see details
make test-verbose
```

#### 5. "Nonce too high" Error

```bash
# Reset Hardhat network
npx hardhat clean

# Or restart the node
# Kill Terminal 1 and start again
make node
```

#### 6. Contract Verification Failed

```bash
# Make sure:
# 1. .env has ETHERSCAN_API_KEY
# 2. Contract is deployed on Sepolia
# 3. Wait 1-2 minutes after deployment

# Manual verification
npx hardhat verify --network sepolia CONTRACT_ADDRESS \
  "Simple Token" "SMPL" "1000000000000000000000000" "200"
```

---

## 🔧 Advanced Commands

### Gas Optimization

```bash
# Generate detailed gas report
make gas-report

# View gas usage per function
REPORT_GAS=true npx hardhat test | grep "SimpleToken"
```

### Contract Size

```bash
# Check if contract exceeds 24KB limit
npx hardhat size-contracts
```

### Flatten Contract

```bash
# Flatten for verification
make flatten

# Output: SimpleToken-flattened.sol
```

### Get Account Information

```bash
# List all Hardhat accounts
npx hardhat accounts

# Check balance in console
await ethers.provider.getBalance("ADDRESS");
```

---

## 📊 Monitoring & Analytics

### On-Chain Monitoring

```javascript
// Listen for Transfer events
token.on("Transfer", (from, to, amount) => {
  console.log(`Transfer: ${from} -> ${to}: ${ethers.formatEther(amount)}`);
});

// Listen for FeeBurned events
token.on("FeeBurned", (from, to, fee, timestamp) => {
  console.log(`Fee Burned: ${ethers.formatEther(fee)} tokens`);
});

// Get all past Transfer events
const filter = token.filters.Transfer();
const events = await token.queryFilter(filter, 0, 'latest');
console.log("Total transfers:", events.length);
```

### Performance Metrics

```bash
# Test execution time
time make test

# Gas usage report
make test-gas

# Coverage percentage
make coverage
```

---

## 🎯 Quick Tasks

### Task 1: Deploy and Test Transfer (5 minutes)

```bash
# Terminal 1
make node

# Terminal 2
make deploy-local
# Save contract address

make console
# In console:
const token = await ethers.getContractAt("SimpleToken", "ADDRESS");
const [owner, user1] = await ethers.getSigners();
await token.removeFromWhitelist(owner.address);
await token.transfer(user1.address, ethers.parseEther("1000"));
await token.balanceOf(user1.address);
```

### Task 2: Test Fee Changes (3 minutes)

```bash
make console
# In console:
const token = await ethers.getContractAt("SimpleToken", "ADDRESS");
await token.feePercent(); // Check current fee
await token.setFeePercent(500); // Set to 5%
await token.feePercent(); // Verify change
```

### Task 3: Test Whitelist (3 minutes)

```bash
make console
# In console:
const token = await ethers.getContractAt("SimpleToken", "ADDRESS");
const [owner, user1] = await ethers.getSigners();
await token.isWhitelisted(user1.address); // false
await token.addToWhitelist(user1.address);
await token.isWhitelisted(user1.address); // true
```

---

## 💡 Pro Tips

1. **Always test locally first**
   ```bash
   make test && make deploy-local
   ```

2. **Use meaningful test descriptions**
   ```bash
   make test-specific TEST="should transfer with fee"
   ```

3. **Save contract addresses**
   ```bash
   echo "CONTRACT_ADDRESS=0x..." >> .env.local
   ```

4. **Monitor gas in development**
   ```bash
   # Add to your workflow
   make test-gas
   ```

5. **Document your deployments**
   ```bash
   # Create deployment log
   echo "$(date): Deployed to Sepolia: ADDRESS" >> deployments.log
   ```

---

## 🔗 Essential Links

- **Project README**: [README.md](./README.md)
- **Challenges**: [CHALLENGES.md](./CHALLENGES.md)
- **Hardhat Docs**: https://hardhat.org/docs
- **OpenZeppelin**: https://docs.openzeppelin.com/
- **Ethers.js**: https://docs.ethers.org/

---

## 📞 Need Help?

1. Check [README.md](./README.md) Common Issues section
2. Run `make help` for all available commands
3. Review test files for examples
4. Ask in Ethereum Stack Exchange

---

**Quick Reference Version**: 1.0  
**Last Updated**: February 2026  
**For**: SimpleToken Project

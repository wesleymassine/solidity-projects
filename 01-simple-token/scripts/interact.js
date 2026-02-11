/**
 * Interact Script - SimpleToken
 * Complete interactive operations for blockchain learning
 * 
 * Este script permite interagir com o contrato de forma interativa
 * This script allows interactive contract operations
 * 
 * Usage:
 *   npx hardhat run scripts/interact.js --network localhost
 *   npx hardhat run scripts/interact.js --network sepolia
 */

const hre = require("hardhat");

/**
 * Main interaction function
 * Função principal de interação
 */
async function main() {
    // Get network information | Obter informação da rede
    const network = hre.network.name;
    console.log("\n[NETWORK] Network | Rede:", network);
    console.log("=".repeat(80));

    // Get signers | Obter signers
    const [owner, user1, user2, user3] = await hre.ethers.getSigners();
    console.log("\n[ACCOUNTS] Accounts | Contas:");
    console.log("Owner:", owner.address);
    console.log("User1:", user1.address);
    console.log("User2:", user2.address);
    console.log("User3:", user3.address);

    // Get contract address from environment or use default
    let CONTRACT_ADDRESS;

    if (network === "localhost" || network === "hardhat") {
        CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS_LOCAL || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    } else if (network === "sepolia") {
        CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS_SEPOLIA;
        if (!CONTRACT_ADDRESS) {
            console.log("Error: CONTRACT_ADDRESS_SEPOLIA not set in .env file");
            process.exit(1);
        }
    } else {
        CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    }

    console.log("\nContract Address:", CONTRACT_ADDRESS);

    // Get contract instance | Obter instância do contrato
    const SimpleToken = await hre.ethers.getContractFactory("SimpleToken");
    const token = await SimpleToken.attach(CONTRACT_ADDRESS);

    console.log("\n" + "=".repeat(80));
    console.log("[OPERATIONS] BASIC OPERATIONS | OPERAÇÕES BÁSICAS");
    console.log("=".repeat(80));

    // 1. Get contract information | Obter informações do contrato
    console.log("\n[1]  Contract Information | Informações do Contrato:");
    console.log("-".repeat(60));

    const info = await token.getContractInfo();
    const decimals = await token.decimals();
    const isPaused = await token.paused();

    console.log("Name | Nome:", info.name_);
    console.log("Symbol | Símbolo:", info.symbol_);
    console.log("Total Supply | Supply Total:", hre.ethers.formatEther(info.totalSupply_), "SMPL");
    console.log("Decimals | Decimais:", decimals.toString());
    console.log("Fee Percent | Taxa Percentual:", (Number(info.feePercent_) / 100).toFixed(2) + "%");
    console.log("Max Transaction | Máx. Transação:", hre.ethers.formatEther(info.maxTxAmount), "SMPL");
    console.log("Total Fees Burned | Total de Taxas Queimadas:", hre.ethers.formatEther(info.totalBurned), "SMPL");
    console.log("Is Paused | Está Pausado:", isPaused);

    // 2. Check balances | Verificar saldos
    console.log("\n[2]  Account Balances | Saldos das Contas:");
    console.log("-".repeat(60));

    const ownerBalance = await token.balanceOf(owner.address);
    const user1Balance = await token.balanceOf(user1.address);
    const user2Balance = await token.balanceOf(user2.address);

    console.log("Owner:", hre.ethers.formatEther(ownerBalance), "SMPL");
    console.log("User1:", hre.ethers.formatEther(user1Balance), "SMPL");
    console.log("User2:", hre.ethers.formatEther(user2Balance), "SMPL");

    // 3. Check whitelist status | Verificar status da whitelist
    console.log("\n[3]  Whitelist Status | Status da Whitelist:");
    console.log("-".repeat(60));

    const ownerWhitelisted = await token.isWhitelisted(owner.address);
    const user1Whitelisted = await token.isWhitelisted(user1.address);
    const user2Whitelisted = await token.isWhitelisted(user2.address);

    console.log("Owner:", ownerWhitelisted ? "[OK] Whitelisted | Na whitelist" : "[ERROR] Not whitelisted | Não está na whitelist");
    console.log("User1:", user1Whitelisted ? "[OK] Whitelisted | Na whitelist" : "[ERROR] Not whitelisted | Não está na whitelist");
    console.log("User2:", user2Whitelisted ? "[OK] Whitelisted | Na whitelist" : "[ERROR] Not whitelisted | Não está na whitelist");

    console.log("\n" + "=".repeat(80));
    console.log("[TRANSFERS] TRANSFER OPERATIONS | OPERAÇÕES DE TRANSFERÊNCIA");
    console.log("=".repeat(80));

    // 4. Transfer from owner (whitelisted) to user1 | Transferir do owner (whitelist) para user1
    console.log("\n[4]  Transfer from Owner to User1 (No Fee) | Transferência do Owner para User1 (Sem Taxa):");
    console.log("-".repeat(60));

    const amount1 = hre.ethers.parseEther("1000");
    console.log("Transferring | Transferindo:", hre.ethers.formatEther(amount1), "SMPL");
    console.log("From | De:", owner.address.slice(0, 10) + "...");
    console.log("To | Para:", user1.address.slice(0, 10) + "...");

    const tx1 = await token.transfer(user1.address, amount1);
    console.log("\n[PENDING] Transaction sent | Transação enviada...");
    console.log("TX Hash:", tx1.hash);

    const receipt1 = await tx1.wait();
    console.log("[OK] Transaction confirmed | Transação confirmada!");
    console.log("Block Number | Número do Bloco:", receipt1.blockNumber);
    console.log("Gas Used | Gas Usado:", receipt1.gasUsed.toString());

    // Verify balance | Verificar saldo
    const user1NewBalance = await token.balanceOf(user1.address);
    console.log("\n[RESULTS] User1 New Balance | Novo Saldo User1:", hre.ethers.formatEther(user1NewBalance), "SMPL");
    console.log("Expected | Esperado:", hre.ethers.formatEther(amount1), "SMPL (no fee | sem taxa)");

    // 5. Remove owner from whitelist | Remover owner da whitelist
    console.log("\n[5]  Remove Owner from Whitelist | Remover Owner da Whitelist:");
    console.log("-".repeat(60));

    console.log("Removing owner from whitelist...");
    const tx2 = await token.removeFromWhitelist(owner.address);
    await tx2.wait();
    console.log("[OK] Owner removed from whitelist | Owner removido da whitelist");

    // 6. Transfer from owner (not whitelisted) with fee | Transferir do owner (não whitelist) com taxa
    console.log("\n[6]  Transfer from Owner to User2 (With Fee) | Transferência do Owner para User2 (Com Taxa):");
    console.log("-".repeat(60));

    const amount2 = hre.ethers.parseEther("1000");
    console.log("Transferring | Transferindo:", hre.ethers.formatEther(amount2), "SMPL");
    console.log("Fee | Taxa: 2% (20 SMPL)");
    console.log("Expected to receive | Esperado receber:", "980 SMPL");

    const tx3 = await token.transfer(user2.address, amount2);
    console.log("\n[PENDING] Transaction sent | Transação enviada...");

    const receipt3 = await tx3.wait();
    console.log("[OK] Transaction confirmed | Transação confirmada!");
    console.log("Gas Used | Gas Usado:", receipt3.gasUsed.toString());

    // Parse events | Analisar eventos
    const transferEvent = receipt3.logs.find(log => {
        try {
            const parsed = token.interface.parseLog({ topics: log.topics, data: log.data });
            return parsed.name === "Transfer";
        } catch {
            return false;
        }
    });

    if (transferEvent) {
        const parsed = token.interface.parseLog({ topics: transferEvent.topics, data: transferEvent.data });
        console.log("\n[CONTRACT] Transfer Event | Evento de Transferência:");
        console.log("From | De:", parsed.args.from);
        console.log("To | Para:", parsed.args.to);
        console.log("Amount | Quantidade:", hre.ethers.formatEther(parsed.args.value), "SMPL");
    }

    // Verify balance and fees | Verificar saldo e taxas
    const user2NewBalance = await token.balanceOf(user2.address);
    const totalFeesBurned = await token.totalFeesBurned();

    console.log("\n[RESULTS] Results | Resultados:");
    console.log("User2 Balance | Saldo User2:", hre.ethers.formatEther(user2NewBalance), "SMPL");
    console.log("Total Fees Burned | Total de Taxas Queimadas:", hre.ethers.formatEther(totalFeesBurned), "SMPL");

    // 7. Transfer between non-whitelisted users | Transferir entre usuários não-whitelist
    console.log("\n[7]  Transfer from User1 to User2 (Both not whitelisted) | Transferência User1 para User2 (Ambos não whitelist):");
    console.log("-".repeat(60));

    const amount3 = hre.ethers.parseEther("100");
    console.log("Transferring | Transferindo:", hre.ethers.formatEther(amount3), "SMPL");
    console.log("Fee | Taxa: 2% (2 SMPL)");
    console.log("Expected to receive | Esperado receber:", "98 SMPL");

    const tx4 = await token.connect(user1).transfer(user2.address, amount3);
    await tx4.wait();
    console.log("[OK] Transaction confirmed | Transação confirmada!");

    const user2FinalBalance = await token.balanceOf(user2.address);
    console.log("\n[RESULTS] User2 Final Balance | Saldo Final User2:", hre.ethers.formatEther(user2FinalBalance), "SMPL");

    console.log("\n" + "=".repeat(80));
    console.log("[ADMIN]  ADMINISTRATIVE OPERATIONS | OPERAÇÕES ADMINISTRATIVAS");
    console.log("=".repeat(80));

    // 8. Change fee percentage | Mudar percentual de taxa
    console.log("\n[8]  Change Fee Percentage | Mudar Percentual de Taxa:");
    console.log("-".repeat(60));

    const currentFee = await token.feePercent();
    console.log("Current Fee | Taxa Atual:", (Number(currentFee) / 100).toFixed(2) + "%");

    const newFee = 300; // 3%
    console.log("Changing to | Mudando para:", (newFee / 100).toFixed(2) + "%");

    const tx5 = await token.setFeePercent(newFee);
    await tx5.wait();
    console.log("[OK] Fee changed | Taxa mudada!");

    const updatedFee = await token.feePercent();
    console.log("New Fee | Nova Taxa:", (Number(updatedFee) / 100).toFixed(2) + "%");

    // 9. Set max transaction amount | Definir quantidade máxima de transação
    console.log("\n[9]  Set Max Transaction Amount | Definir Quantidade Máxima de Transação:");
    console.log("-".repeat(60));

    const newMaxTx = hre.ethers.parseEther("5000");
    console.log("Setting max transaction to | Definindo máx. transação para:", hre.ethers.formatEther(newMaxTx), "SMPL");

    const tx6 = await token.setMaxTransactionAmount(newMaxTx);
    await tx6.wait();
    console.log("[OK] Max transaction amount updated | Quantidade máxima atualizada!");

    const info2 = await token.getContractInfo();
    console.log("New Max Transaction | Nova Máx. Transação:", hre.ethers.formatEther(info2.maxTxAmount), "SMPL");

    // 10. Add user to whitelist | Adicionar usuário à whitelist
    console.log("\n[10] Add User1 to Whitelist | Adicionar User1 à Whitelist:");
    console.log("-".repeat(60));

    const tx7 = await token.addToWhitelist(user1.address);
    await tx7.wait();
    console.log("[OK] User1 added to whitelist | User1 adicionado à whitelist!");

    const user1WhitelistedNew = await token.isWhitelisted(user1.address);
    console.log("User1 Whitelist Status | Status Whitelist User1:", user1WhitelistedNew ? "[OK] Yes | Sim" : "[ERROR] No | Não");

    console.log("\n" + "=".repeat(80));
    console.log("[CALCULATIONS] FEE CALCULATIONS | CÁLCULOS DE TAXA");
    console.log("=".repeat(80));

    // 11. Calculate fees for different amounts | Calcular taxas para diferentes quantidades
    console.log("\n[1][1]  Fee Calculations | Cálculos de Taxa:");
    console.log("-".repeat(60));

    const amounts = [
        hre.ethers.parseEther("100"),
        hre.ethers.parseEther("1000"),
        hre.ethers.parseEther("10000"),
    ];

    console.log("\nCurrent fee rate | Taxa atual:", (Number(updatedFee) / 100).toFixed(2) + "%\n");

    for (const amt of amounts) {
        const [fee, afterFee] = await token.calculateFee(amt);
        console.log(`Amount | Quantidade: ${hre.ethers.formatEther(amt).padEnd(10)} SMPL`);
        console.log(`Fee | Taxa:         ${hre.ethers.formatEther(fee).padEnd(10)} SMPL`);
        console.log(`Receives | Recebe:  ${hre.ethers.formatEther(afterFee).padEnd(10)} SMPL`);
        console.log("-".repeat(40));
    }

    console.log("\n" + "=".repeat(80));
    console.log("[RESULTS] FINAL CONTRACT STATE | ESTADO FINAL DO CONTRATO");
    console.log("=".repeat(80));

    // 12. Display final contract state | Exibir estado final do contrato
    console.log("\n[1][2]  Final Contract Information | Informações Finais do Contrato:");
    console.log("-".repeat(60));

    const finalInfo = await token.getContractInfo();
    const finalOwnerBalance = await token.balanceOf(owner.address);
    const finalUser1Balance = await token.balanceOf(user1.address);
    const finalUser2Balance = await token.balanceOf(user2.address);
    const finalUser3Balance = await token.balanceOf(user3.address);

    console.log("\n[CONTRACT] Contract Data | Dados do Contrato:");
    console.log("Total Supply | Supply Total:", hre.ethers.formatEther(finalInfo.totalSupply_), "SMPL");
    console.log("Fee Percent | Taxa Percentual:", (Number(finalInfo.feePercent_) / 100).toFixed(2) + "%");
    console.log("Max Transaction | Máx. Transação:", hre.ethers.formatEther(finalInfo.maxTxAmount), "SMPL");
    console.log("Total Fees Burned | Total de Taxas Queimadas:", hre.ethers.formatEther(finalInfo.totalBurned), "SMPL");

    console.log("\n[SUPPLY] Account Balances | Saldos das Contas:");
    console.log("Owner:", hre.ethers.formatEther(finalOwnerBalance), "SMPL");
    console.log("User1:", hre.ethers.formatEther(finalUser1Balance), "SMPL");
    console.log("User2:", hre.ethers.formatEther(finalUser2Balance), "SMPL");
    console.log("User3:", hre.ethers.formatEther(finalUser3Balance), "SMPL");

    console.log("\n[OK] Whitelist Status | Status da Whitelist:");
    const finalOwnerWL = await token.isWhitelisted(owner.address);
    const finalUser1WL = await token.isWhitelisted(user1.address);
    const finalUser2WL = await token.isWhitelisted(user2.address);
    console.log("Owner:", finalOwnerWL ? "Yes | Sim" : "No | Não");
    console.log("User1:", finalUser1WL ? "Yes | Sim" : "No | Não");
    console.log("User2:", finalUser2WL ? "Yes | Sim" : "No | Não");

    // Calculate total distributed | Calcular total distribuído
    const totalDistributed = finalOwnerBalance + finalUser1Balance + finalUser2Balance + finalUser3Balance;
    const totalBurned = await token.totalFeesBurned();
    const totalAccounted = totalDistributed + totalBurned;

    console.log("\n[CALCULATIONS] Token Distribution | Distribuição de Tokens:");
    console.log("Total in Accounts | Total em Contas:", hre.ethers.formatEther(totalDistributed), "SMPL");
    console.log("Total Burned (Fees) | Total Queimado (Taxas):", hre.ethers.formatEther(totalBurned), "SMPL");
    console.log("Total Accounted | Total Contabilizado:", hre.ethers.formatEther(totalAccounted), "SMPL");
    console.log("Initial Supply | Supply Inicial:", hre.ethers.formatEther(finalInfo.totalSupply_), "SMPL");

    const difference = finalInfo.totalSupply_ - totalAccounted;
    if (difference === 0n) {
        console.log("[OK] All tokens accounted for | Todos os tokens contabilizados!");
    } else {
        console.log("[WARNING]  Difference | Diferença:", hre.ethers.formatEther(difference), "SMPL");
    }

    console.log("\n" + "=".repeat(80));
    console.log("[OK] INTERACTION COMPLETE | INTERAÇÃO COMPLETA");
    console.log("=".repeat(80));
    console.log("\n[LEARN] Next Steps | Próximos Passos:");
    console.log("1. Run this script again to see idempotent behavior");
    console.log("   Execute este script novamente para ver comportamento idempotente");
    console.log("\n2. Try the Hardhat console for interactive exploration:");
    console.log("   Tente o console Hardhat para exploração interativa:");
    console.log("   npx hardhat console --network localhost");
    console.log("\n3. Check the challenges in CHALLENGES.md");
    console.log("   Verifique os desafios em CHALLENGES.md");
    console.log("\n4. Deploy to Sepolia testnet:");
    console.log("   Faça deploy na testnet Sepolia:");
    console.log("   make deploy-sepolia");
    console.log("\n");
}

// Execute main function | Executar função principal
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n[ERROR] Error | Erro:", error);
        process.exit(1);
    });

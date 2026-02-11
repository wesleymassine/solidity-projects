/**
 * Check Balance Script
 * Quick script to check token balance for any address
 * 
 * Script rápido para verificar saldo de tokens de qualquer endereço
 * 
 * Usage:
 *   npx hardhat run scripts/checkBalance.js --network localhost
 *   
 * With custom address:
 *   ADDRESS=0x... npx hardhat run scripts/checkBalance.js --network localhost
 */

const hre = require("hardhat");

async function main() {
    console.log("\n" + "=".repeat(80));
    console.log("$ SimpleToken - Balance Checker | Verificador de Saldo");
    console.log("=".repeat(80));

    // Get network info | Obter info da rede
    const network = hre.network.name;
    console.log("\n[NETWORK] Network | Rede:", network);

    // Get contract address | Obter endereço do contrato
    const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    console.log("[CONTRACT] Contract:", CONTRACT_ADDRESS.slice(0, 10) + "...");

    // Get contract instance | Obter instância do contrato
    const token = await hre.ethers.getContractAt("SimpleToken", CONTRACT_ADDRESS);

    // Get token info | Obter info do token
    const name = await token.name();
    const symbol = await token.symbol();
    console.log("[TOKEN]  Token:", name, `(${symbol})`);

    // Get address to check | Obter endereço para verificar
    let addressToCheck = process.env.ADDRESS;

    if (!addressToCheck) {
        // Use first signer if no address provided | Use primeiro signer se nenhum endereço fornecido
        const [defaultSigner] = await hre.ethers.getSigners();
        addressToCheck = defaultSigner.address;
        console.log("\n No address provided, using default signer");
        console.log("   Nenhum endereço fornecido, usando signer padrão");
    }

    console.log("\n" + "-".repeat(80));
    console.log("[ACCOUNTS] Address | Endereço:", addressToCheck);
    console.log("-".repeat(80));

    try {
        // Get balance | Obter saldo
        const balance = await token.balanceOf(addressToCheck);
        const formattedBalance = hre.ethers.formatEther(balance);

        console.log("\n[SUPPLY] Balance | Saldo:");
        console.log(`   ${formattedBalance} ${symbol}`);

        // Get ETH balance too | Obter saldo de ETH também
        const ethBalance = await hre.ethers.provider.getBalance(addressToCheck);
        const formattedEthBalance = hre.ethers.formatEther(ethBalance);
        console.log(`\n[GAS] ETH Balance | Saldo ETH:`);
        console.log(`   ${formattedEthBalance} ETH`);

        // Check if whitelisted | Verificar se está na whitelist
        const isWhitelisted = await token.isWhitelisted(addressToCheck);
        console.log("\n[OK] Whitelist Status | Status da Whitelist:");
        console.log(`   ${isWhitelisted ? "Whitelisted | Na whitelist" : "Not whitelisted | Não está na whitelist"}`);

        if (isWhitelisted) {
            console.log("   → Transfers will NOT incur fees");
            console.log("   → Transferências NÃO terão taxas");
        } else {
            console.log("   → Transfers will incur fees");
            console.log("   → Transferências terão taxas");
        }

        // Show what fees would be for some amounts | Mostrar quais seriam as taxas para algumas quantidades
        if (balance > 0) {
            console.log("\n" + "-".repeat(80));
            console.log("[CALCULATIONS] Fee Calculations for This Balance | Cálculos de Taxa para Este Saldo");
            console.log("-".repeat(80));

            const feePercent = await token.feePercent();
            console.log(`\nCurrent fee rate | Taxa atual: ${(Number(feePercent) / 100).toFixed(2)}%\n`);

            // Calculate for different percentages of balance | Calcular para diferentes percentagens do saldo
            const percentages = [10, 25, 50, 100];

            for (const pct of percentages) {
                const amount = (balance * BigInt(pct)) / 100n;

                if (amount > 0) {
                    const [fee, afterFee] = await token.calculateFee(amount);

                    console.log(`If you transfer ${pct}% of balance | Se transferir ${pct}% do saldo:`);
                    console.log(`  Amount | Quantidade:     ${hre.ethers.formatEther(amount)} ${symbol}`);

                    if (!isWhitelisted) {
                        console.log(`  Fee | Taxa:           ${hre.ethers.formatEther(fee)} ${symbol}`);
                        console.log(`  Recipient gets | Recebe: ${hre.ethers.formatEther(afterFee)} ${symbol}`);
                    } else {
                        console.log(`  Fee | Taxa:           0 ${symbol} (whitelisted | na whitelist)`);
                        console.log(`  Recipient gets | Recebe: ${hre.ethers.formatEther(amount)} ${symbol}`);
                    }
                    console.log("");
                }
            }
        }

        // Check if this is the owner | Verificar se este é o dono
        const owner = await token.owner();
        if (addressToCheck.toLowerCase() === owner.toLowerCase()) {
            console.log("-".repeat(80));
            console.log("👑 This is the contract owner | Este é o dono do contrato");
            console.log("-".repeat(80));

            console.log("\nOwner privileges | Privilégios do dono:");
            console.log("  • Can change fee percentage | Pode mudar percentual de taxa");
            console.log("  • Can manage whitelist | Pode gerenciar whitelist");
            console.log("  • Can pause/unpause contract | Pode pausar/despausar contrato");
            console.log("  • Can set max transaction amount | Pode definir quantidade máxima de transação");
        }

        // Get total supply for percentage | Obter supply total para percentagem
        const totalSupply = await token.totalSupply();
        const percentage = (Number(balance) / Number(totalSupply)) * 100;

        console.log("\n" + "-".repeat(80));
        console.log("[RESULTS] Supply Information | Informações de Supply");
        console.log("-".repeat(80));
        console.log(`\nTotal Supply | Supply Total: ${hre.ethers.formatEther(totalSupply)} ${symbol}`);
        console.log(`Your Holdings | Suas Participações: ${percentage.toFixed(6)}% of supply | do supply`);

    } catch (error) {
        console.error("\n[ERROR] Error checking balance | Erro ao verificar saldo:");
        console.error(error.message);

        if (error.message.includes("invalid address")) {
            console.log("\n[TIP] Tip | Dica: Make sure the address is valid");
            console.log("   Certifique-se de que o endereço é válido");
            console.log("   Example | Exemplo: ADDRESS=0x... npx hardhat run scripts/checkBalance.js");
        }
    }

    console.log("\n" + "=".repeat(80));
    console.log("[OK] Balance check complete | Verificação de saldo completa");
    console.log("=".repeat(80));

    console.log("\n[TIP] Tips | Dicas:");
    console.log("\nCheck another address | Verificar outro endereço:");
    console.log("  ADDRESS=0x123... npx hardhat run scripts/checkBalance.js --network localhost");

    console.log("\nUse with Sepolia | Usar com Sepolia:");
    console.log("  ADDRESS=0x123... npx hardhat run scripts/checkBalance.js --network sepolia");

    console.log("\nSet default contract | Definir contrato padrão:");
    console.log("  export CONTRACT_ADDRESS=0x...");
    console.log("");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n[ERROR] Error | Erro:", error);
        process.exit(1);
    });

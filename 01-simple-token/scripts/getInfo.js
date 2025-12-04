/**
 * Get Contract Information Script
 * Quick read-only script to check contract state
 * 
 * Script rápido somente-leitura para verificar estado do contrato
 * 
 * Usage:
 *   npx hardhat run scripts/getInfo.js --network localhost
 *   npx hardhat run scripts/getInfo.js --network sepolia
 */

const hre = require("hardhat");

async function main() {
    console.log("\n" + "=".repeat(80));
    console.log("[RESULTS] SimpleToken - Contract Information | Informações do Contrato");
    console.log("=".repeat(80));

    // Get network info | Obter info da rede
    const network = hre.network.name;
    console.log("\n[NETWORK] Network | Rede:", network);

    // Get contract address | Obter endereço do contrato
    const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    console.log("[CONTRACT] Contract Address | Endereço:", CONTRACT_ADDRESS);

    // Get contract instance | Obter instância do contrato
    const token = await hre.ethers.getContractAt("SimpleToken", CONTRACT_ADDRESS);

    // Get all contract information at once | Obter todas informações do contrato de uma vez
    console.log("\n" + "-".repeat(80));
    console.log("[INFO] Basic Information | Informações Básicas");
    console.log("-".repeat(80));

    try {
        const info = await token.getContractInfo();
        const decimals = await token.decimals();
        const isPaused = await token.paused();

        console.log("\n[TOKEN]  Token Details | Detalhes do Token:");
        console.log("   Name | Nome:", info.name_);
        console.log("   Symbol | Símbolo:", info.symbol_);
        console.log("   Decimals | Decimais:", decimals.toString());

        console.log("\n[SUPPLY] Supply Information | Informações de Supply:");
        console.log("   Total Supply | Supply Total:", hre.ethers.formatEther(info.totalSupply_), "SMPL");
        console.log("   Total Burned | Total Queimado:", hre.ethers.formatEther(info.totalBurned), "SMPL");
        console.log("   Circulating Supply | Supply Circulante:",
            hre.ethers.formatEther(info.totalSupply_ - info.totalBurned), "SMPL");

        console.log("\n[ADMIN]  Configuration | Configuração:");
        console.log("   Fee Percentage | Taxa Percentual:", (Number(info.feePercent_) / 100).toFixed(2) + "%");
        console.log("   Max Transaction | Máx. Transação:", hre.ethers.formatEther(info.maxTxAmount), "SMPL");
        console.log("   Paused | Pausado:", isPaused ? "Yes | Sim" : "No | Não");

        // Get owner information | Obter informações do dono
        console.log("\n" + "-".repeat(80));
        console.log("[ACCOUNTS] Owner Information | Informações do Proprietário");
        console.log("-".repeat(80));

        const owner = await token.owner();
        console.log("\n   Address | Endereço:", owner);

        const ownerBalance = await token.balanceOf(owner);
        console.log("   Balance | Saldo:", hre.ethers.formatEther(ownerBalance), "SMPL");

        const ownerWhitelisted = await token.isWhitelisted(owner);
        console.log("   Whitelisted | Na Whitelist:", ownerWhitelisted ? "Yes | Sim" : "No | Não");

        // Get current accounts | Obter contas atuais
        console.log("\n" + "-".repeat(80));
        console.log("[ACCOUNTS] Account Balances | Saldos das Contas");
        console.log("-".repeat(80));

        const [signer1, signer2, signer3, signer4] = await hre.ethers.getSigners();
        const accounts = [signer1, signer2, signer3, signer4];

        console.log("");
        for (let i = 0; i < accounts.length; i++) {
            const balance = await token.balanceOf(accounts[i].address);
            const whitelisted = await token.isWhitelisted(accounts[i].address);

            if (balance > 0 || accounts[i].address === owner) {
                console.log(`   Account ${i} | Conta ${i}:`, accounts[i].address.slice(0, 10) + "...");
                console.log(`     Balance | Saldo: ${hre.ethers.formatEther(balance)} SMPL`);
                console.log(`     Whitelisted | Whitelist: ${whitelisted ? "[OK]" : "[ERROR]"}`);
                console.log("");
            }
        }

        // Fee calculations | Cálculos de taxa
        console.log("-".repeat(80));
        console.log("[CALCULATIONS] Fee Calculations | Cálculos de Taxa");
        console.log("-".repeat(80));

        const testAmounts = [
            hre.ethers.parseEther("100"),
            hre.ethers.parseEther("1000"),
            hre.ethers.parseEther("10000"),
        ];

        console.log("\n   Current Rate | Taxa Atual:", (Number(info.feePercent_) / 100).toFixed(2) + "%\n");

        for (const amount of testAmounts) {
            const [fee, afterFee] = await token.calculateFee(amount);
            const amountStr = hre.ethers.formatEther(amount);
            const feeStr = hre.ethers.formatEther(fee);
            const afterFeeStr = hre.ethers.formatEther(afterFee);

            console.log(`   Transfer | Transferir: ${amountStr.padEnd(10)} SMPL`);
            console.log(`     Fee | Taxa:        ${feeStr.padEnd(10)} SMPL`);
            console.log(`     Receives | Recebe:  ${afterFeeStr.padEnd(10)} SMPL`);
            console.log("");
        }

        // Statistics | Estatísticas
        console.log("-".repeat(80));
        console.log("[STATS] Statistics | Estatísticas");
        console.log("-".repeat(80));

        const totalBurned = await token.totalFeesBurned();
        const burnPercentage = (Number(totalBurned) / Number(info.totalSupply_)) * 100;

        console.log("\n   Total Fees Burned | Total de Taxas Queimadas:", hre.ethers.formatEther(totalBurned), "SMPL");
        console.log("   Burn Percentage | Percentual Queimado:", burnPercentage.toFixed(4) + "%");
        console.log("   Deflation Rate | Taxa de Deflação:",
            burnPercentage > 0 ? "Deflationary | Deflacionário" : "None | Nenhuma");

        // Try to get some events | Tentar obter alguns eventos
        console.log("\n" + "-".repeat(80));
        console.log("[EVENTS] Recent Events | Eventos Recentes");
        console.log("-".repeat(80));

        try {
            const currentBlock = await hre.ethers.provider.getBlockNumber();
            const fromBlock = Math.max(0, currentBlock - 100); // Last 100 blocks | Últimos 100 blocos

            // Get Transfer events | Obter eventos Transfer
            const transferFilter = token.filters.Transfer();
            const transferEvents = await token.queryFilter(transferFilter, fromBlock, currentBlock);

            console.log("\n   Total Transfer Events | Total de Eventos Transfer:", transferEvents.length);

            if (transferEvents.length > 0) {
                console.log("\n   Last 5 Transfers | Últimas 5 Transferências:");
                const recentTransfers = transferEvents.slice(-5);

                for (const event of recentTransfers) {
                    console.log(`     Block ${event.blockNumber}:`);
                    console.log(`       From | De: ${event.args.from.slice(0, 10)}...`);
                    console.log(`       To | Para: ${event.args.to.slice(0, 10)}...`);
                    console.log(`       Amount | Quantidade: ${hre.ethers.formatEther(event.args.value)} SMPL`);
                }
            }

            // Get FeeBurned events | Obter eventos FeeBurned
            const feeFilter = token.filters.FeeBurned();
            const feeEvents = await token.queryFilter(feeFilter, fromBlock, currentBlock);

            console.log("\n   Total Fee Burned Events | Total de Eventos de Taxa Queimada:", feeEvents.length);

        } catch (error) {
            console.log("\n   [WARNING]  Could not fetch events | Não foi possível buscar eventos");
            console.log("   (This is normal for some networks | Isso é normal para algumas redes)");
        }

    } catch (error) {
        console.error("\n[ERROR] Error fetching contract data | Erro ao buscar dados do contrato:");
        console.error(error.message);
    }

    console.log("\n" + "=".repeat(80));
    console.log("[OK] Information retrieval complete | Recuperação de informações completa");
    console.log("=".repeat(80));
    console.log("\n[TIP] Tips | Dicas:");
    console.log("   • Use this script to quickly check contract state");
    console.log("     Use este script para verificar rapidamente o estado do contrato");
    console.log("\n   • Set CONTRACT_ADDRESS environment variable:");
    console.log("     Defina a variável de ambiente CONTRACT_ADDRESS:");
    console.log("     export CONTRACT_ADDRESS=0x...");
    console.log("\n   • For detailed interactions, use scripts/interact.js");
    console.log("     Para interações detalhadas, use scripts/interact.js");
    console.log("");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("\n[ERROR] Error | Erro:", error);
        process.exit(1);
    });

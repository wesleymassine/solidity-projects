// SPDX-License-Identifier: MIT
pragma solidity 0.8.33;

// ============================================================================
// SIMPLE TOKEN WITH TRANSFER FEES - ERC20 Implementation
// Project 1.1: Token ERC20 com Taxas
// ============================================================================

// Reference files: DataTypes.sol, Functions.sol, Standards.sol, BestPractices.sol
// Arquivos de referência: DataTypes.sol, Functions.sol, Standards.sol, BestPractices.sol

/**
 * @title SimpleToken
 * @author Wesley Santos
 * @notice ERC20 token with 2% transfer fee and whitelist functionality
 * @dev Implements ERC20 standard with custom fee mechanism and access control
 *
 * Features / Funcionalidades:
 * - Transfer with 2% fee (Taxa de 2% nas transferências)
 * - Whitelist addresses pay no fees (Endereços na whitelist não pagam taxas)
 * - Automatic burn of fee amount (Queima automática do valor da taxa)
 * - Owner can change fee percentage (Owner pode mudar a porcentagem da taxa)
 * - Pausable mechanism (Mecanismo de pausa)
 * - Max transaction amount limit (Limite de valor máximo por transação)
 */

// ============================================================================
// IMPORTS
// ============================================================================

// Import OpenZeppelin contracts for security and standard implementation
// Importar contratos OpenZeppelin para segurança e implementação padrão
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

// ============================================================================
// CONTRACT
// ============================================================================

contract SimpleToken is ERC20, Ownable, Pausable {
    // ========================================================================
    // STATE VARIABLES
    // ========================================================================

    // Fee configuration (stored in basis points: 200 = 2%)
    // Configuração de taxa (armazenada em pontos base: 200 = 2%)
    uint256 public feePercent;

    // Maximum allowed in basis points (10000 = 100%)
    // Máximo permitido em pontos base (10000 = 100%)
    uint256 public constant MAX_FEE_PERCENT = 1000; // 10% maximum

    // Maximum transaction amount (0 = no limit)
    // Valor máximo por transação (0 = sem limite)
    uint256 public maxTransactionAmount;

    // Whitelist mapping: addresses that don't pay fees
    // Mapeamento de whitelist: endereços que não pagam taxas
    mapping(address => bool) public whitelist;

    // Track total fees collected and burned
    // Rastrear total de taxas coletadas e queimadas
    uint256 public totalFeesBurned;

    // ========================================================================
    // CUSTOM ERRORS (Gas-efficient error handling)
    // ========================================================================

    // Error when fee percentage exceeds maximum allowed
    // Erro quando porcentagem de taxa excede o máximo permitido
    error FeePercentTooHigh(uint256 requested, uint256 maximum);

    // Error when trying to add zero address to whitelist
    // Erro ao tentar adicionar endereço zero à whitelist
    error InvalidAddress();

    // Error when transaction amount exceeds maximum
    // Erro quando valor da transação excede o máximo
    error TransactionAmountTooHigh(uint256 amount, uint256 maximum);

    // Error when trying to transfer to zero address
    // Erro ao tentar transferir para endereço zero
    error TransferToZeroAddress();

    // Error when transfer amount is zero
    // Erro quando valor de transferência é zero
    error ZeroAmount();

    // ========================================================================
    // EVENTS (For off-chain tracking and indexing)
    // ========================================================================

    // Emitted when fee percentage is changed
    // Emitido quando porcentagem de taxa é alterada
    event FeePercentChanged(
        uint256 oldFeePercent,
        uint256 newFeePercent,
        uint256 timestamp
    );

    // Emitted when address is added to whitelist
    // Emitido quando endereço é adicionado à whitelist
    event WhitelistAdded(address indexed account, uint256 timestamp);

    // Emitted when address is removed from whitelist
    // Emitido quando endereço é removido da whitelist
    event WhitelistRemoved(address indexed account, uint256 timestamp);

    // Emitted when fee is collected and burned
    // Emitido quando taxa é coletada e queimada
    event FeeBurned(
        address indexed from,
        address indexed to,
        uint256 amount,
        uint256 timestamp
    );

    // Emitted when max transaction amount is changed
    // Emitido quando valor máximo de transação é alterado
    event MaxTransactionAmountChanged(
        uint256 oldAmount,
        uint256 newAmount,
        uint256 timestamp
    );

    // ========================================================================
    // CONSTRUCTOR
    // ========================================================================

    /**
     * @notice Initialize the token with name, symbol, initial supply and fee
     * @dev Mints initial supply to deployer and sets up initial configuration
     * @param name_ Token name (e.g., "Simple Token")
     * @param symbol_ Token symbol (e.g., "SMPL")
     * @param initialSupply_ Initial token supply (in wei, e.g., 1000000 * 10**18)
     * @param feePercent_ Initial fee percentage in basis points (e.g., 200 = 2%)
     */
    constructor(
        string memory name_,
        string memory symbol_,
        uint256 initialSupply_,
        uint256 feePercent_
    ) ERC20(name_, symbol_) Ownable(msg.sender) {
        // Validate fee percentage is within acceptable range
        // Validar que porcentagem de taxa está dentro do alcance aceitável
        if (feePercent_ > MAX_FEE_PERCENT) {
            revert FeePercentTooHigh(feePercent_, MAX_FEE_PERCENT);
        }

        // Set initial fee percentage
        // Definir porcentagem inicial de taxa
        feePercent = feePercent_;

        // No max transaction limit by default
        // Sem limite de transação máxima por padrão
        maxTransactionAmount = 0;

        // Add owner to whitelist automatically
        // Adicionar owner à whitelist automaticamente
        whitelist[msg.sender] = true;

        // Mint initial supply to deployer
        // Mintar fornecimento inicial para o deployer
        _mint(msg.sender, initialSupply_);

        // Emit initial events for tracking
        // Emitir eventos iniciais para rastreamento
        emit WhitelistAdded(msg.sender, block.timestamp);
    }

    // ========================================================================
    // CORE TRANSFER FUNCTIONS (Override ERC20)
    // ========================================================================

    /**
     * @notice Transfer tokens with automatic fee deduction
     * @dev Overrides ERC20 transfer to add fee logic
     * @param to Recipient address
     * @param amount Amount to transfer (before fee)
     * @return bool Success status
     */
    function transfer(
        address to,
        uint256 amount
    ) public override whenNotPaused returns (bool) {
        // Perform transfer with fee logic
        // Executar transferência com lógica de taxa
        _transferWithFee(msg.sender, to, amount);
        return true;
    }

    /**
     * @notice Transfer tokens from one address to another with fee
     * @dev Overrides ERC20 transferFrom to add fee logic
     * @param from Sender address
     * @param to Recipient address
     * @param amount Amount to transfer (before fee)
     * @return bool Success status
     */
    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) public override whenNotPaused returns (bool) {
        // Check and update allowance (standard ERC20 behavior)
        // Verificar e atualizar allowance (comportamento padrão ERC20)
        _spendAllowance(from, msg.sender, amount);

        // Perform transfer with fee logic
        // Executar transferência com lógica de taxa
        _transferWithFee(from, to, amount);
        return true;
    }

    // ========================================================================
    // INTERNAL TRANSFER LOGIC
    // ========================================================================

    /**
     * @notice Internal function to handle transfer with fee calculation
     * @dev Implements Checks-Effects-Interactions pattern
     * @param from Sender address
     * @param to Recipient address
     * @param amount Amount to transfer (before fee)
     */
    function _transferWithFee(
        address from,
        address to,
        uint256 amount
    ) internal {
        // ====================================================================
        // CHECKS (Validations)
        // ====================================================================

        // Check for zero address
        // Verificar endereço zero
        if (to == address(0)) {
            revert TransferToZeroAddress();
        }

        // Check for zero amount
        // Verificar valor zero
        if (amount == 0) {
            revert ZeroAmount();
        }

        // Check max transaction amount limit (if set)
        // Verificar limite de valor máximo de transação (se definido)
        if (maxTransactionAmount > 0 && amount > maxTransactionAmount) {
            revert TransactionAmountTooHigh(amount, maxTransactionAmount);
        }

        // ====================================================================
        // EFFECTS (State changes)
        // ====================================================================

        // Check if sender or receiver is whitelisted (no fee)
        // Verificar se remetente ou destinatário está na whitelist (sem taxa)
        bool senderOrReceiverWhitelisted = whitelist[from] || whitelist[to];

        if (senderOrReceiverWhitelisted || feePercent == 0) {
            // No fee: transfer full amount
            // Sem taxa: transferir valor total
            _transfer(from, to, amount);
        } else {
            // Calculate fee (using basis points: 10000 = 100%)
            // Calcular taxa (usando pontos base: 10000 = 100%)
            uint256 feeAmount = (amount * feePercent) / 10000;

            // Calculate amount to transfer (original - fee)
            // Calcular valor a transferir (original - taxa)
            uint256 transferAmount = amount - feeAmount;

            // Transfer reduced amount to recipient
            // Transferir valor reduzido para destinatário
            _transfer(from, to, transferAmount);

            // Burn the fee amount (permanently remove from supply)
            // Queimar valor da taxa (remover permanentemente do fornecimento)
            _burn(from, feeAmount);

            // Update total fees burned counter
            // Atualizar contador total de taxas queimadas
            totalFeesBurned += feeAmount;

            // Emit event for fee burned
            // Emitir evento para taxa queimada
            emit FeeBurned(from, to, feeAmount, block.timestamp);
        }
    }

    // ========================================================================
    // ADMIN FUNCTIONS (Only Owner)
    // ========================================================================

    /**
     * @notice Change the fee percentage
     * @dev Only owner can call. Fee cannot exceed MAX_FEE_PERCENT
     * @param newFeePercent New fee percentage in basis points (200 = 2%)
     */
    function setFeePercent(uint256 newFeePercent) external onlyOwner {
        // Validate new fee percentage
        // Validar nova porcentagem de taxa
        if (newFeePercent > MAX_FEE_PERCENT) {
            revert FeePercentTooHigh(newFeePercent, MAX_FEE_PERCENT);
        }

        // Store old value for event
        // Armazenar valor antigo para evento
        uint256 oldFeePercent = feePercent;

        // Update fee percentage
        // Atualizar porcentagem de taxa
        feePercent = newFeePercent;

        // Emit event
        // Emitir evento
        emit FeePercentChanged(oldFeePercent, newFeePercent, block.timestamp);
    }

    /**
     * @notice Add address to whitelist (no fees)
     * @dev Only owner can call
     * @param account Address to add to whitelist
     */
    function addToWhitelist(address account) external onlyOwner {
        // Validate address
        // Validar endereço
        if (account == address(0)) {
            revert InvalidAddress();
        }

        // Add to whitelist
        // Adicionar à whitelist
        whitelist[account] = true;

        // Emit event
        // Emitir evento
        emit WhitelistAdded(account, block.timestamp);
    }

    /**
     * @notice Remove address from whitelist
     * @dev Only owner can call
     * @param account Address to remove from whitelist
     */
    function removeFromWhitelist(address account) external onlyOwner {
        // Validate address
        // Validar endereço
        if (account == address(0)) {
            revert InvalidAddress();
        }

        // Remove from whitelist
        // Remover da whitelist
        whitelist[account] = false;

        // Emit event
        // Emitir evento
        emit WhitelistRemoved(account, block.timestamp);
    }

    /**
     * @notice Set maximum transaction amount
     * @dev Only owner can call. Set to 0 to remove limit
     * @param amount Maximum amount allowed per transaction (0 = no limit)
     */
    function setMaxTransactionAmount(uint256 amount) external onlyOwner {
        // Store old value for event
        // Armazenar valor antigo para evento
        uint256 oldAmount = maxTransactionAmount;

        // Update max transaction amount
        // Atualizar valor máximo de transação
        maxTransactionAmount = amount;

        // Emit event
        // Emitir evento
        emit MaxTransactionAmountChanged(oldAmount, amount, block.timestamp);
    }

    /**
     * @notice Pause all transfers
     * @dev Only owner can call. Used for emergency situations
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpause all transfers
     * @dev Only owner can call
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    // ========================================================================
    // VIEW FUNCTIONS (Read-only, no gas cost)
    // ========================================================================

    /**
     * @notice Calculate fee for a given amount
     * @dev View function - no gas cost when called externally
     * @param amount Amount to calculate fee for
     * @return feeAmount Calculated fee amount
     * @return transferAmount Amount after fee deduction
     */
    function calculateFee(
        uint256 amount
    ) external view returns (uint256 feeAmount, uint256 transferAmount) {
        // Calculate fee using basis points
        // Calcular taxa usando pontos base
        feeAmount = (amount * feePercent) / 10000;

        // Calculate transfer amount
        // Calcular valor de transferência
        transferAmount = amount - feeAmount;

        return (feeAmount, transferAmount);
    }

    /**
     * @notice Check if address is whitelisted
     * @dev View function - no gas cost
     * @param account Address to check
     * @return bool True if whitelisted
     */
    function isWhitelisted(address account) external view returns (bool) {
        return whitelist[account];
    }

    /**
     * @notice Get contract information
     * @dev Returns key contract parameters in one call
     * @return name_ Token name
     * @return symbol_ Token symbol
     * @return totalSupply_ Current total supply
     * @return feePercent_ Current fee percentage
     * @return maxTxAmount Maximum transaction amount
     * @return totalBurned Total fees burned
     */
    function getContractInfo()
        external
        view
        returns (
            string memory name_,
            string memory symbol_,
            uint256 totalSupply_,
            uint256 feePercent_,
            uint256 maxTxAmount,
            uint256 totalBurned
        )
    {
        return (
            name(),
            symbol(),
            totalSupply(),
            feePercent,
            maxTransactionAmount,
            totalFeesBurned
        );
    }
}

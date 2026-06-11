// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";
import "./interfaces/IBalanceManager.sol";

/// @title BalanceManager
/// @notice Computes encrypted balances via FHE operations
contract BalanceManager is SepoliaZamaFHEVMConfig {
    // ===== Storage =====
    mapping(uint256 => mapping(address => euint64)) public balances;
    address public expenseTrackerAddress;
    address public settlementEngineAddress;

    // ===== Events =====
    event BalanceUpdated(uint256 indexed groupId, address indexed member);
    event BalanceRevealed(uint256 indexed groupId, address indexed member);

    // ===== Errors =====
    error OnlyExpenseTracker();
    error OnlySettlementEngine();
    error UnauthorizedReveal();

    // ===== Modifiers =====
    modifier onlyExpenseTracker() {
        if (msg.sender != expenseTrackerAddress) revert OnlyExpenseTracker();
        _;
    }

    modifier onlySettlementEngine() {
        if (msg.sender != settlementEngineAddress)
            revert OnlySettlementEngine();
        _;
    }

    // ===== Functions =====

    /// @notice Initialize with contract addresses
    /// @param expenseTracker ExpenseTracker contract address
    /// @param settlementEngine SettlementEngine contract address
    function initialize(
        address expenseTracker,
        address settlementEngine
    ) external {
        expenseTrackerAddress = expenseTracker;
        settlementEngineAddress = settlementEngine;
    }

    /// @notice Compute encrypted balance for a member (sum of all expenses)
    /// @param groupId Group ID
    /// @param member Member address
    /// @return Encrypted balance (positive = owed money, negative = owes money)
    function computeBalance(
        uint256 groupId,
        address member
    ) external view returns (euint64) {
        // In full implementation, this would:
        // 1. Sum all expenses where member is payer
        // 2. Subtract all expenses where member is participant
        // 3. Return encrypted total (using FHE arithmetic)

        return balances[groupId][member];
    }

    /// @notice Reveal balance for caller (requires EIP-712 authorization)
    /// @param groupId Group ID
    /// @return Decrypted balance in cents
    function revealBalance(uint256 groupId) external view returns (uint256) {
        // In full implementation, this would:
        // 1. Verify caller owns the wallet
        // 2. Decrypt balance using EIP-712 signature
        // 3. Return plaintext cents value

        // Placeholder: return encrypted balance (would be decrypted in real impl)
        return 0;
    }

    /// @notice Update balance for a member
    /// @param groupId Group ID
    /// @param member Member address
    /// @param amount Encrypted amount to add/subtract
    function updateBalance(
        uint256 groupId,
        address member,
        euint64 amount
    ) external onlyExpenseTracker {
        balances[groupId][member] = FHE.add(balances[groupId][member], amount);
        FHE.allowThis(balances[groupId][member]);
        FHE.allow(balances[groupId][member], member);

        emit BalanceUpdated(groupId, member);
    }

    /// @notice Get balance without decryption (for inter-contract use)
    /// @param groupId Group ID
    /// @param member Member address
    /// @return Encrypted balance handle
    function getEncryptedBalance(
        uint256 groupId,
        address member
    ) external view returns (euint64) {
        return balances[groupId][member];
    }
}

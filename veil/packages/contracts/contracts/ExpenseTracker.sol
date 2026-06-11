// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";
import "./interfaces/IExpenseTracker.sol";

/// @title ExpenseTracker
/// @notice Stores encrypted expenses and tracks expense metadata
contract ExpenseTracker is SepoliaZamaFHEVMConfig {
    // ===== Types =====
    struct Expense {
        address payer;
        euint64 amount; // Encrypted, in cents
        string description;
        address[] participants;
        uint256 timestamp;
        bool disputed;
    }

    // ===== Storage =====
    mapping(uint256 => Expense[]) public expenses;
    address public balanceManagerAddress;
    address public groupRegistryAddress;

    // ===== Events =====
    event ExpenseAdded(uint256 indexed groupId, uint256 indexed index);
    event ExpenseFlagged(uint256 indexed groupId, uint256 indexed index);

    // ===== Errors =====
    error OnlyBalanceManager();
    error InvalidExpense();

    // ===== Modifiers =====
    modifier onlyBalanceManager() {
        if (msg.sender != balanceManagerAddress) revert OnlyBalanceManager();
        _;
    }

    // ===== Functions =====

    /// @notice Initialize with contract addresses
    /// @param balanceManager BalanceManager contract address
    /// @param groupRegistry GroupRegistry contract address
    function initialize(
        address balanceManager,
        address groupRegistry
    ) external {
        balanceManagerAddress = balanceManager;
        groupRegistryAddress = groupRegistry;
    }

    /// @notice Add an encrypted expense to a group
    /// @param groupId Group ID
    /// @param inputHandle FHE encrypted amount handle
    /// @param inputProof FHE input proof
    /// @param description Expense description (public)
    /// @param participants Array of participant addresses
    function addExpense(
        uint256 groupId,
        bytes calldata inputHandle,
        bytes calldata inputProof,
        string memory description,
        address[] calldata participants
    ) external {
        if (participants.length == 0) revert InvalidExpense();

        // Convert external encrypted input to euint64
        euint64 amount = FHE.fromExternal(inputHandle, inputProof);

        // Grant FHE permissions
        FHE.allowThis(amount);
        FHE.allow(amount, msg.sender);

        // Create expense struct
        Expense memory expense = Expense({
            payer: msg.sender,
            amount: amount,
            description: description,
            participants: participants,
            timestamp: block.timestamp,
            disputed: false
        });

        // Store expense
        expenses[groupId].push(expense);
        uint256 expenseIndex = expenses[groupId].length - 1;

        emit ExpenseAdded(groupId, expenseIndex);
    }

    /// @notice Get total expense count for a group
    /// @param groupId Group ID
    /// @return Count of expenses
    function getExpenseCount(uint256 groupId) external view returns (uint256) {
        return expenses[groupId].length;
    }

    /// @notice Get an expense (only public fields)
    /// @param groupId Group ID
    /// @param index Expense index
    /// @return Expense struct (amount handle not included)
    function getExpense(
        uint256 groupId,
        uint256 index
    )
        external
        view
        returns (
            address payer,
            string memory description,
            uint256 timestamp,
            bool disputed
        )
    {
        Expense storage expense = expenses[groupId][index];
        return (
            expense.payer,
            expense.description,
            expense.timestamp,
            expense.disputed
        );
    }

    /// @notice Get expense participants
    /// @param groupId Group ID
    /// @param index Expense index
    /// @return Array of participant addresses
    function getExpenseParticipants(
        uint256 groupId,
        uint256 index
    ) external view returns (address[] memory) {
        return expenses[groupId][index].participants;
    }

    /// @notice Flag an expense as disputed
    /// @param groupId Group ID
    /// @param expenseIndex Expense index
    function flagExpense(uint256 groupId, uint256 expenseIndex) external {
        if (expenseIndex >= expenses[groupId].length) revert InvalidExpense();

        expenses[groupId][expenseIndex].disputed = true;

        emit ExpenseFlagged(groupId, expenseIndex);
    }
}

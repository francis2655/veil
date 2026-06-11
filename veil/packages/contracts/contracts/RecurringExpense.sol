// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title RecurringExpense
/// @notice Scheduled auto-split expenses that execute periodically
contract RecurringExpense is SepoliaZamaFHEVMConfig {
    // ===== Types =====
    struct Recurring {
        address creator;
        uint256 groupId;
        euint64 amount; // Encrypted, in cents
        address[] participants;
        string description;
        uint256 frequency; // Seconds between executions
        uint256 startDate;
        uint256 nextExecution;
        bool active;
    }

    // ===== Storage =====
    mapping(uint256 => Recurring[]) public recurringExpenses;
    mapping(bytes32 => uint256) public lastExecution;
    address public expenseTrackerAddress;

    // ===== Events =====
    event RecurringScheduled(
        uint256 indexed groupId,
        uint256 indexed recurringId
    );
    event RecurringExecuted(
        uint256 indexed groupId,
        uint256 indexed recurringId
    );
    event RecurringCancelled(
        uint256 indexed groupId,
        uint256 indexed recurringId
    );

    // ===== Errors =====
    error RecurringNotFound();
    error NotCreator();
    error TooEarlyToExecute();

    // ===== Modifiers =====
    modifier onlyCreator(uint256 groupId, uint256 recurringId) {
        if (recurringExpenses[groupId][recurringId].creator != msg.sender)
            revert NotCreator();
        _;
    }

    // ===== Functions =====

    /// @notice Initialize with ExpenseTracker address
    /// @param expenseTracker ExpenseTracker contract address
    function initialize(address expenseTracker) external {
        expenseTrackerAddress = expenseTracker;
    }

    /// @notice Schedule a recurring expense
    /// @param groupId Group ID
    /// @param inputHandle Encrypted amount handle
    /// @param inputProof Amount proof
    /// @param description Expense description
    /// @param participants Participant addresses
    /// @param frequency Execution frequency in seconds (e.g., 604800 for weekly)
    /// @param startDate Start timestamp
    /// @return recurringId ID of scheduled expense
    function scheduleExpense(
        uint256 groupId,
        bytes calldata inputHandle,
        bytes calldata inputProof,
        string memory description,
        address[] calldata participants,
        uint256 frequency,
        uint256 startDate
    ) external returns (uint256) {
        // Convert external encrypted input to euint64
        euint64 amount = FHE.fromExternal(inputHandle, inputProof);

        // Grant FHE permissions
        FHE.allowThis(amount);
        FHE.allow(amount, msg.sender);

        Recurring memory recurring = Recurring({
            creator: msg.sender,
            groupId: groupId,
            amount: amount,
            participants: participants,
            description: description,
            frequency: frequency,
            startDate: startDate,
            nextExecution: startDate,
            active: true
        });

        recurringExpenses[groupId].push(recurring);
        uint256 recurringId = recurringExpenses[groupId].length - 1;

        emit RecurringScheduled(groupId, recurringId);
        return recurringId;
    }

    /// @notice Execute a recurring expense (called by keeper/contract)
    /// @param groupId Group ID
    /// @param recurringId Recurring expense ID
    function executeRecurring(uint256 groupId, uint256 recurringId) external {
        if (recurringId >= recurringExpenses[groupId].length)
            revert RecurringNotFound();

        Recurring storage recurring = recurringExpenses[groupId][recurringId];
        if (!recurring.active) revert RecurringNotFound();
        if (block.timestamp < recurring.nextExecution)
            revert TooEarlyToExecute();

        // TODO: Call ExpenseTracker.addExpense with recurring.amount

        // Update next execution time
        recurring.nextExecution = block.timestamp + recurring.frequency;

        emit RecurringExecuted(groupId, recurringId);
    }

    /// @notice Cancel a recurring expense
    /// @param groupId Group ID
    /// @param recurringId Recurring expense ID
    function cancelRecurring(
        uint256 groupId,
        uint256 recurringId
    ) external onlyCreator(groupId, recurringId) {
        if (recurringId >= recurringExpenses[groupId].length)
            revert RecurringNotFound();

        recurringExpenses[groupId][recurringId].active = false;

        emit RecurringCancelled(groupId, recurringId);
    }

    /// @notice Get recurring expense details
    /// @param groupId Group ID
    /// @param recurringId Recurring expense ID
    /// @return Recurring struct (amount handle not included for privacy)
    function getRecurring(
        uint256 groupId,
        uint256 recurringId
    )
        external
        view
        returns (
            address creator,
            uint256 frequency,
            uint256 startDate,
            uint256 nextExecution,
            bool active
        )
    {
        Recurring storage recurring = recurringExpenses[groupId][recurringId];
        return (
            recurring.creator,
            recurring.frequency,
            recurring.startDate,
            recurring.nextExecution,
            recurring.active
        );
    }

    /// @notice Get recurring expense count for a group
    /// @param groupId Group ID
    /// @return Count of recurring expenses
    function getRecurringCount(
        uint256 groupId
    ) external view returns (uint256) {
        return recurringExpenses[groupId].length;
    }
}

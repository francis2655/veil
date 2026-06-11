// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title SettlementEngine
/// @notice Creates settlements and compresses debt into minimal payment set
contract SettlementEngine is SepoliaZamaFHEVMConfig {
    // ===== Types =====
    struct Payment {
        address from;
        address to;
        uint256 amount; // In cents
        bool completed;
        uint256 completedAt;
    }

    struct Settlement {
        uint256 groupId;
        uint256 cutoffTimestamp;
        Payment[] payments;
        bool finalized;
        uint256 createdAt;
    }

    // ===== Storage =====
    mapping(uint256 => Settlement[]) public settlements;
    address public expenseTrackerAddress;
    address public balanceManagerAddress;
    address public trustScoreAddress;

    // ===== Events =====
    event SettlementCreated(
        uint256 indexed groupId,
        uint256 indexed settlementId
    );
    event PaymentRecorded(
        uint256 indexed groupId,
        uint256 indexed settlementId,
        address indexed from,
        address indexed to,
        uint256 amount
    );
    event SettlementFinalized(
        uint256 indexed groupId,
        uint256 indexed settlementId
    );

    // ===== Errors =====
    error SettlementNotFound();
    error PaymentAlreadyCompleted();
    error OnlyExpenseTracker();

    // ===== Modifiers =====
    modifier onlyExpenseTracker() {
        if (msg.sender != expenseTrackerAddress) revert OnlyExpenseTracker();
        _;
    }

    // ===== Functions =====

    /// @notice Initialize with contract addresses
    /// @param expenseTracker ExpenseTracker contract address
    /// @param balanceManager BalanceManager contract address
    /// @param trustScore TrustScore contract address
    function initialize(
        address expenseTracker,
        address balanceManager,
        address trustScore
    ) external {
        expenseTrackerAddress = expenseTracker;
        balanceManagerAddress = balanceManager;
        trustScoreAddress = trustScore;
    }

    /// @notice Create a new settlement (snapshot of expenses up to cutoff time)
    /// @param groupId Group ID
    /// @param cutoffTimestamp Timestamp cutoff for included expenses
    /// @return settlementId ID of created settlement
    function createSettlement(
        uint256 groupId,
        uint256 cutoffTimestamp
    ) external returns (uint256) {
        Settlement memory settlement = Settlement({
            groupId: groupId,
            cutoffTimestamp: cutoffTimestamp,
            payments: new Payment[](0),
            finalized: false,
            createdAt: block.timestamp
        });

        settlements[groupId].push(settlement);
        uint256 settlementId = settlements[groupId].length - 1;

        // TODO: Compress debt here using FHE balance operations
        // This is where the settlement would be computed from encrypted balances

        emit SettlementCreated(groupId, settlementId);
        return settlementId;
    }

    /// @notice Record an on-chain payment for a settlement
    /// @param groupId Group ID
    /// @param from Payer address
    /// @param to Recipient address
    /// @param amount Payment amount in cents
    function recordPayment(
        uint256 groupId,
        address from,
        address to,
        uint256 amount
    ) external {
        Settlement storage settlement = settlements[groupId][
            settlements[groupId].length - 1
        ];

        Payment memory payment = Payment({
            from: from,
            to: to,
            amount: amount,
            completed: true,
            completedAt: block.timestamp
        });

        settlement.payments.push(payment);

        emit PaymentRecorded(
            groupId,
            settlements[groupId].length - 1,
            from,
            to,
            amount
        );
    }

    /// @notice Get settlement details
    /// @param groupId Group ID
    /// @param settlementId Settlement ID
    /// @return Settlement struct
    function getSettlement(
        uint256 groupId,
        uint256 settlementId
    ) external view returns (Settlement memory) {
        return settlements[groupId][settlementId];
    }

    /// @notice Get settlement count for a group
    /// @param groupId Group ID
    /// @return Count of settlements
    function getSettlementCount(
        uint256 groupId
    ) external view returns (uint256) {
        return settlements[groupId].length;
    }

    /// @notice Get all payments in a settlement
    /// @param groupId Group ID
    /// @param settlementId Settlement ID
    /// @return Array of payments
    function getSettlementPayments(
        uint256 groupId,
        uint256 settlementId
    ) external view returns (Payment[] memory) {
        return settlements[groupId][settlementId].payments;
    }

    /// @notice Finalize a settlement (no more payments can be recorded)
    /// @param groupId Group ID
    /// @param settlementId Settlement ID
    function finalizeSettlement(
        uint256 groupId,
        uint256 settlementId
    ) external {
        if (settlementId >= settlements[groupId].length)
            revert SettlementNotFound();

        settlements[groupId][settlementId].finalized = true;

        emit SettlementFinalized(groupId, settlementId);
    }
}

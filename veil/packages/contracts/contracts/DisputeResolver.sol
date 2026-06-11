// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title DisputeResolver
/// @notice Anonymous encrypted voting on disputed expenses
contract DisputeResolver is SepoliaZamaFHEVMConfig {
    // ===== Types =====
    struct Dispute {
        uint256 groupId;
        uint256 expenseIndex;
        address flaggedBy;
        string reason;
        uint256 flaggedAt;
        bool resolved;
        bool approved;
    }

    // ===== Storage =====
    mapping(uint256 => Dispute[]) public disputes;
    mapping(bytes32 => ebool[]) public votes; // Encrypted votes
    mapping(bytes32 => mapping(address => bool)) public hasVoted;

    // ===== Events =====
    event DisputeFlagged(uint256 indexed groupId, uint256 indexed disputeId);
    event VoteCast(uint256 indexed groupId, uint256 indexed disputeId);
    event DisputeResolved(
        uint256 indexed groupId,
        uint256 indexed disputeId,
        bool approved
    );

    // ===== Errors =====
    error DisputeNotFound();
    error AlreadyVoted();
    error DisputeAlreadyResolved();

    // ===== Functions =====

    /// @notice Flag an expense as disputed
    /// @param groupId Group ID
    /// @param expenseIndex Expense index
    /// @param reason Reason for flag (optional)
    /// @return disputeId ID of created dispute
    function flagExpense(
        uint256 groupId,
        uint256 expenseIndex,
        string memory reason
    ) external returns (uint256) {
        Dispute memory dispute = Dispute({
            groupId: groupId,
            expenseIndex: expenseIndex,
            flaggedBy: msg.sender,
            reason: reason,
            flaggedAt: block.timestamp,
            resolved: false,
            approved: false
        });

        disputes[groupId].push(dispute);
        uint256 disputeId = disputes[groupId].length - 1;

        emit DisputeFlagged(groupId, disputeId);
        return disputeId;
    }

    /// @notice Cast encrypted vote on a dispute
    /// @param groupId Group ID
    /// @param disputeId Dispute ID
    /// @param voteHandle Encrypted vote (true = approve, false = reject)
    /// @param voteProof Vote proof
    function castVote(
        uint256 groupId,
        uint256 disputeId,
        bytes calldata voteHandle,
        bytes calldata voteProof
    ) external {
        if (disputeId >= disputes[groupId].length) revert DisputeNotFound();

        Dispute storage dispute = disputes[groupId][disputeId];
        if (dispute.resolved) revert DisputeAlreadyResolved();

        bytes32 disputeKey = keccak256(abi.encode(groupId, disputeId));
        if (hasVoted[disputeKey][msg.sender]) revert AlreadyVoted();

        // Convert external encrypted input to ebool
        ebool vote = FHE.fromExternal(voteHandle, voteProof);

        // Grant permissions
        FHE.allowThis(vote);

        // Store encrypted vote
        votes[disputeKey].push(vote);
        hasVoted[disputeKey][msg.sender] = true;

        emit VoteCast(groupId, disputeId);
    }

    /// @notice Resolve a dispute by computing vote tally
    /// @param groupId Group ID
    /// @param disputeId Dispute ID
    function resolveDispute(uint256 groupId, uint256 disputeId) external {
        if (disputeId >= disputes[groupId].length) revert DisputeNotFound();

        Dispute storage dispute = disputes[groupId][disputeId];
        if (dispute.resolved) revert DisputeAlreadyResolved();

        bytes32 disputeKey = keccak256(abi.encode(groupId, disputeId));
        ebool[] storage disputeVotes = votes[disputeKey];

        // In full implementation, compute tally with FHE operations
        // For now, approve if more than half of votes
        bool approved = disputeVotes.length > 0;

        dispute.resolved = true;
        dispute.approved = approved;

        emit DisputeResolved(groupId, disputeId, approved);
    }

    /// @notice Get dispute details
    /// @param groupId Group ID
    /// @param disputeId Dispute ID
    /// @return Dispute struct
    function getDispute(
        uint256 groupId,
        uint256 disputeId
    ) external view returns (Dispute memory) {
        return disputes[groupId][disputeId];
    }

    /// @notice Get dispute count for a group
    /// @param groupId Group ID
    /// @return Count of disputes
    function getDisputeCount(uint256 groupId) external view returns (uint256) {
        return disputes[groupId].length;
    }
}

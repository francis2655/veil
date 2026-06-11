// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title TrustScore
/// @notice Public reputation scores computed from private activity
contract TrustScore is SepoliaZamaFHEVMConfig {
    // ===== Storage =====
    mapping(address => uint256) public scores;
    mapping(address => uint256[]) public scoreHistory;
    mapping(address => uint256) public lastScoreUpdate;

    // ===== Events =====
    event ScoreUpdated(address indexed user, uint256 newScore);

    // ===== Errors =====
    error InvalidScore();

    // ===== Functions =====

    /// @notice Compute trust score for a user (private factors, public result)
    /// @param user User address
    /// @param groupIds Array of group IDs to consider
    /// @return score The computed trust score (0-100)
    function computeScore(
        address user,
        uint256[] calldata groupIds
    ) external returns (uint256) {
        // Score factors (all private):
        // - Number of settled expenses
        // - Payment punctuality
        // - Dispute participation
        // - Settlement timeliness
        // Score is public but computation factors remain private

        uint256 score = 75; // Placeholder computation

        scores[user] = score;
        scoreHistory[user].push(score);
        lastScoreUpdate[user] = block.timestamp;

        emit ScoreUpdated(user, score);
        return score;
    }

    /// @notice Get current trust score for a user
    /// @param user User address
    /// @return Current score
    function getScore(address user) external view returns (uint256) {
        return scores[user];
    }

    /// @notice Get score history for a user
    /// @param user User address
    /// @return Array of historical scores
    function getScoreHistory(
        address user
    ) external view returns (uint256[] memory) {
        return scoreHistory[user];
    }

    /// @notice Initialize score for new user
    /// @param user User address
    function initializeScore(address user) external {
        if (scores[user] == 0) {
            scores[user] = 50; // Starting score
            scoreHistory[user].push(50);
            emit ScoreUpdated(user, 50);
        }
    }
}

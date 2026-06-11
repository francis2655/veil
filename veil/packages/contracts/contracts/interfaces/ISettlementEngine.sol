// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title ISettlementEngine
/// @notice Interface for settlement creation and debt compression
interface ISettlementEngine {
    function createSettlement(
        uint256 groupId,
        uint256 cutoffTimestamp
    ) external returns (uint256);

    function recordPayment(
        uint256 groupId,
        address from,
        address to,
        uint256 amount
    ) external;

    function getSettlementCount(
        uint256 groupId
    ) external view returns (uint256);
}

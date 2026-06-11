// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title IExpenseTracker
/// @notice Interface for encrypted expense storage and tracking
interface IExpenseTracker {
    function addExpense(
        uint256 groupId,
        bytes calldata inputHandle,
        bytes calldata inputProof,
        string memory description,
        address[] calldata participants
    ) external;

    function getExpenseCount(uint256 groupId) external view returns (uint256);

    function flagExpense(uint256 groupId, uint256 expenseIndex) external;
}

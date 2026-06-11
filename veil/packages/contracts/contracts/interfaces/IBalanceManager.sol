// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title IBalanceManager
/// @notice Interface for encrypted balance computation and revelation
interface IBalanceManager {
    function computeBalance(
        uint256 groupId,
        address member
    ) external view returns (euint64);

    function revealBalance(uint256 groupId) external view returns (uint256);

    function updateBalance(
        uint256 groupId,
        address member,
        euint64 amount
    ) external;
}

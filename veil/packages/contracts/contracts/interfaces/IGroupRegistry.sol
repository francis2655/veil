// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";

/// @title IGroupRegistry
/// @notice Interface for group creation and membership management
interface IGroupRegistry {
    function createGroup(
        string memory name,
        string memory description
    ) external returns (uint256);

    function addMember(uint256 groupId, address member) external;

    function removeMember(uint256 groupId, address member) external;

    function isMember(
        uint256 groupId,
        address account
    ) external view returns (bool);

    function getGroupMembers(
        uint256 groupId
    ) external view returns (address[] memory);

    function getGroupCount() external view returns (uint256);
}

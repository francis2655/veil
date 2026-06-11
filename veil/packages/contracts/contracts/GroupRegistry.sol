// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@fhevm/solidity/lib/FHE.sol";
import "@fhevm/solidity/config/ZamaFHEVMConfig.sol";
import "./interfaces/IGroupRegistry.sol";

/// @title GroupRegistry
/// @notice Core group management and membership tracking
/// @dev Inherits FHE capabilities from SepoliaZamaFHEVMConfig
contract GroupRegistry is SepoliaZamaFHEVMConfig {
    // ===== Types =====
    struct Group {
        address creator;
        string name;
        string description;
        uint256 createdAt;
        bool active;
    }

    // ===== Storage =====
    mapping(uint256 => Group) public groups;
    mapping(uint256 => address[]) public groupMembers;
    mapping(uint256 => mapping(address => bool)) public memberStatus;
    uint256 public groupCounter;

    // ===== Events =====
    event GroupCreated(
        uint256 indexed groupId,
        address indexed creator,
        string name
    );
    event MemberAdded(uint256 indexed groupId, address indexed member);
    event MemberRemoved(uint256 indexed groupId, address indexed member);

    // ===== Errors =====
    error GroupNotFound();
    error NotGroupCreator();
    error AlreadyMember();
    error NotMember();
    error GroupInactive();

    // ===== Modifiers =====
    modifier groupExists(uint256 groupId) {
        if (groupId >= groupCounter) revert GroupNotFound();
        if (!groups[groupId].active) revert GroupInactive();
        _;
    }

    modifier onlyGroupCreator(uint256 groupId) {
        if (msg.sender != groups[groupId].creator) revert NotGroupCreator();
        _;
    }

    // ===== Functions =====

    /// @notice Create a new group
    /// @param name Group name
    /// @param description Group description
    /// @return groupId The ID of the created group
    function createGroup(
        string memory name,
        string memory description
    ) external returns (uint256) {
        uint256 groupId = groupCounter++;

        groups[groupId] = Group({
            creator: msg.sender,
            name: name,
            description: description,
            createdAt: block.timestamp,
            active: true
        });

        // Add creator as initial member
        groupMembers[groupId].push(msg.sender);
        memberStatus[groupId][msg.sender] = true;

        emit GroupCreated(groupId, msg.sender, name);
        return groupId;
    }

    /// @notice Add a member to a group
    /// @param groupId Group ID
    /// @param member Member address to add
    function addMember(
        uint256 groupId,
        address member
    ) external groupExists(groupId) onlyGroupCreator(groupId) {
        if (memberStatus[groupId][member]) revert AlreadyMember();

        groupMembers[groupId].push(member);
        memberStatus[groupId][member] = true;

        emit MemberAdded(groupId, member);
    }

    /// @notice Remove a member from a group
    /// @param groupId Group ID
    /// @param member Member address to remove
    function removeMember(
        uint256 groupId,
        address member
    ) external groupExists(groupId) onlyGroupCreator(groupId) {
        if (!memberStatus[groupId][member]) revert NotMember();

        memberStatus[groupId][member] = false;

        // Remove from array
        address[] storage members = groupMembers[groupId];
        for (uint256 i = 0; i < members.length; i++) {
            if (members[i] == member) {
                members[i] = members[members.length - 1];
                members.pop();
                break;
            }
        }

        emit MemberRemoved(groupId, member);
    }

    /// @notice Check if address is a group member
    /// @param groupId Group ID
    /// @param account Address to check
    /// @return True if member
    function isMember(
        uint256 groupId,
        address account
    ) external view groupExists(groupId) returns (bool) {
        return memberStatus[groupId][account];
    }

    /// @notice Get all members of a group
    /// @param groupId Group ID
    /// @return Array of member addresses
    function getGroupMembers(
        uint256 groupId
    ) external view groupExists(groupId) returns (address[] memory) {
        return groupMembers[groupId];
    }

    /// @notice Get total number of groups
    /// @return Total group count
    function getGroupCount() external view returns (uint256) {
        return groupCounter;
    }

    /// @notice Get group details
    /// @param groupId Group ID
    /// @return Group struct
    function getGroup(
        uint256 groupId
    ) external view groupExists(groupId) returns (Group memory) {
        return groups[groupId];
    }
}

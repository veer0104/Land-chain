// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract LandRegistry {

    /* ------------------------------------------------------------ */
    /*                          ENUMS                               */
    /* ------------------------------------------------------------ */

    enum Status { Pending, Approved, Rejected, Revoked }

    /* ------------------------------------------------------------ */
    /*                          STRUCTS                             */
    /* ------------------------------------------------------------ */

    struct Property {
        uint id;
        address owner;
        string location;
        string ipfsHash;
        Status status;
        uint256 area;
        string propertyType;
        uint256 timestamp;

        string approvalRemark;
        string rejectionReason;
        string revokeRemark;
    }

    struct TransferRecord {
        address from;
        address to;
        uint256 timestamp;
    }

    struct ActionRecord {
        string action;   // "APPROVED", "REJECTED", "REVOKED"
        string remark;
        uint256 timestamp;
    }

    /* ------------------------------------------------------------ */
    /*                          STATE                               */
    /* ------------------------------------------------------------ */

    uint public propertyCount;

    mapping(uint => Property) public properties;
    mapping(uint => TransferRecord[]) public transferHistory;
    mapping(uint => ActionRecord[]) public actionHistory;

    address public admin;

    /* ------------------------------------------------------------ */
    /*                          EVENTS                              */
    /* ------------------------------------------------------------ */

    event PropertyRegistered(uint id, address owner, string location);
    event PropertyApproved(uint id);
    event PropertyRejected(uint id);
    event PropertyRevoked(uint id);
    event OwnershipTransferred(uint id, address from, address to);

    /* ------------------------------------------------------------ */
    /*                       CONSTRUCTOR                            */
    /* ------------------------------------------------------------ */

    constructor() {
        admin = msg.sender;
    }

    /* ------------------------------------------------------------ */
    /*                        MODIFIERS                             */
    /* ------------------------------------------------------------ */

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier onlyOwner(uint _id) {
        require(properties[_id].owner == msg.sender, "Only property owner can perform this action");
        _;
    }

    modifier propertyExists(uint _id) {
        require(_id > 0 && _id <= propertyCount, "Property does not exist");
        _;
    }

    /* ------------------------------------------------------------ */
    /*                    PROPERTY ACTIONS                          */
    /* ------------------------------------------------------------ */

    function registerProperty(
        string memory _location,
        string memory _ipfsHash,
        uint256 _area,
        string memory _propertyType
    ) public {
        propertyCount++;

        properties[propertyCount] = Property(
            propertyCount,
            msg.sender,
            _location,
            _ipfsHash,
            Status.Pending,
            _area,
            _propertyType,
            block.timestamp,
            "",
            "",
            ""
        );

        emit PropertyRegistered(propertyCount, msg.sender, _location);
    }

    function approveProperty(uint _id, string memory _remark)
        public
        onlyAdmin
        propertyExists(_id)
    {
        require(properties[_id].status == Status.Pending, "Already processed");
        require(bytes(_remark).length > 0, "Remark required");

        properties[_id].status = Status.Approved;
        properties[_id].approvalRemark = _remark;

        actionHistory[_id].push(ActionRecord(
            "APPROVED",
            _remark,
            block.timestamp
        ));

        emit PropertyApproved(_id);
    }

    function rejectProperty(uint _id, string memory _reason)
        public
        onlyAdmin
        propertyExists(_id)
    {
        require(properties[_id].status == Status.Pending, "Already processed");
        require(bytes(_reason).length > 0, "Reason required");

        properties[_id].status = Status.Rejected;
        properties[_id].rejectionReason = _reason;

        actionHistory[_id].push(ActionRecord(
            "REJECTED",
            _reason,
            block.timestamp
        ));

        emit PropertyRejected(_id);
    }

    function revokeProperty(uint _id, string memory _remark)
        public
        onlyAdmin
        propertyExists(_id)
    {
        require(properties[_id].status == Status.Approved, "Only approved can be revoked");
        require(bytes(_remark).length > 0, "Revoke reason required");

        properties[_id].status = Status.Revoked;
        properties[_id].revokeRemark = _remark;

        actionHistory[_id].push(ActionRecord(
            "REVOKED",
            _remark,
            block.timestamp
        ));

        emit PropertyRevoked(_id);
    }

    function transferOwnership(uint _id, address _newOwner)
        public
        onlyOwner(_id)
        propertyExists(_id)
    {
        require(properties[_id].status == Status.Approved, "Property must be approved");
        require(_newOwner != address(0), "Invalid address");
        require(_newOwner != msg.sender, "Cannot transfer to yourself");

        address prevOwner = properties[_id].owner;
        properties[_id].owner = _newOwner;

        transferHistory[_id].push(TransferRecord({
            from: prevOwner,
            to: _newOwner,
            timestamp: block.timestamp
        }));

        emit OwnershipTransferred(_id, prevOwner, _newOwner);
    }

    /* ------------------------------------------------------------ */
    /*                        VIEW FUNCTIONS                        */
    /* ------------------------------------------------------------ */

    function getProperty(uint _id)
        public
        view
        propertyExists(_id)
        returns (Property memory)
    {
        return properties[_id];
    }

    function getAllProperties()
        public
        view
        returns (Property[] memory)
    {
        Property[] memory all = new Property[](propertyCount);

        for (uint i = 1; i <= propertyCount; i++) {
            all[i - 1] = properties[i];
        }

        return all;
    }

    function getMyProperties()
        public
        view
        returns (Property[] memory)
    {
        uint count = 0;

        for (uint i = 1; i <= propertyCount; i++) {
            if (properties[i].owner == msg.sender) count++;
        }

        Property[] memory myProps = new Property[](count);
        uint idx = 0;

        for (uint i = 1; i <= propertyCount; i++) {
            if (properties[i].owner == msg.sender) {
                myProps[idx++] = properties[i];
            }
        }

        return myProps;
    }

    function getTransferHistory(uint _id)
        public
        view
        propertyExists(_id)
        returns (TransferRecord[] memory)
    {
        return transferHistory[_id];
    }

    function getActionHistory(uint _id)
        public
        view
        propertyExists(_id)
        returns (ActionRecord[] memory)
    {
        return actionHistory[_id];
    }
}
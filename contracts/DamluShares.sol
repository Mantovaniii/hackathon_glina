// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Cotas fictícias para testnet. Nunca representa investimento ou dinheiro real.
contract DamluShares {
    address public immutable owner;
    mapping(address => bool) public issuers;
    mapping(address => bool) public approved;
    mapping(address => uint256) public balanceOf;
    mapping(bytes32 => bool) public mintedOperation;
    uint256 public totalSupply;

    event WalletApproval(address indexed wallet, bool approved);
    event IssuerApproval(address indexed issuer, bool approved);
    event SharesIssued(bytes32 indexed operationId, address indexed to, uint256 amount);
    event SharesTransferred(address indexed from, address indexed to, uint256 amount);
    event SharesRedeemed(address indexed from, uint256 amount);

    error Unauthorized();
    error InvalidInput();
    error WalletNotApproved();
    error AlreadyIssued();
    error InsufficientBalance();

    constructor() {
        owner = msg.sender;
        issuers[msg.sender] = true;
        approved[msg.sender] = true;
    }

    modifier onlyOwner() { if (msg.sender != owner) revert Unauthorized(); _; }
    modifier onlyIssuer() { if (!issuers[msg.sender]) revert Unauthorized(); _; }

    function setIssuer(address issuer, bool enabled) external onlyOwner {
        if (issuer == address(0)) revert InvalidInput();
        issuers[issuer] = enabled;
        emit IssuerApproval(issuer, enabled);
    }

    function setApproved(address wallet, bool enabled) external onlyOwner {
        if (wallet == address(0)) revert InvalidInput();
        approved[wallet] = enabled;
        emit WalletApproval(wallet, enabled);
    }

    function mintOnce(bytes32 operationId, address to, uint256 amount) external onlyIssuer {
        if (operationId == bytes32(0) || to == address(0) || amount == 0) revert InvalidInput();
        if (!approved[to]) revert WalletNotApproved();
        if (mintedOperation[operationId]) revert AlreadyIssued();
        mintedOperation[operationId] = true;
        balanceOf[to] += amount;
        totalSupply += amount;
        emit SharesIssued(operationId, to, amount);
    }

    function transfer(address to, uint256 amount) external {
        if (to == address(0) || amount == 0) revert InvalidInput();
        if (!approved[msg.sender] || !approved[to]) revert WalletNotApproved();
        if (balanceOf[msg.sender] < amount) revert InsufficientBalance();
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit SharesTransferred(msg.sender, to, amount);
    }

    function redeem(uint256 amount) external {
        if (amount == 0) revert InvalidInput();
        if (!approved[msg.sender]) revert WalletNotApproved();
        if (balanceOf[msg.sender] < amount) revert InsufficientBalance();
        balanceOf[msg.sender] -= amount;
        totalSupply -= amount;
        emit SharesRedeemed(msg.sender, amount);
    }
}

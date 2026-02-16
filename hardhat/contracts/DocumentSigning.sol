// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DocumentSigning {
    struct Document {
        address signer;
        uint256 timestamp; // 0 means "not registered"
    }

    // Minimal on-chain state: hash -> {signer, timestamp}
    mapping(bytes32 => Document) private documents;

    // Events ARE logs; indexed fields allow efficient filtering by hash/signer.
    event DocumentSigned(bytes32 indexed docHash, address indexed signer, uint256 timestamp);

    error EmptyHash();
    error AlreadySigned(bytes32 docHash);
    error NotFound(bytes32 docHash);

    /// @notice Register a document hash as "signed" by msg.sender
    /// @dev Prevents overwriting: a hash can only be signed once in this version.
    function signDocument(bytes32 docHash) external {
        if (docHash == bytes32(0)) revert EmptyHash();
        if (documents[docHash].timestamp != 0) revert AlreadySigned(docHash);

        documents[docHash] = Document({
            signer: msg.sender,
            timestamp: block.timestamp
        });

        emit DocumentSigned(docHash, msg.sender, block.timestamp);
    }

    /// @notice Check if a document hash has been registered
    function exists(bytes32 docHash) external view returns (bool) {
        return documents[docHash].timestamp != 0;
    }

    /// @notice Read signer + timestamp; reverts if missing to avoid "empty default" ambiguity
    function getDocument(bytes32 docHash) external view returns (address signer, uint256 timestamp) {
        Document storage doc = documents[docHash];
        if (doc.timestamp == 0) revert NotFound(docHash);
        return (doc.signer, doc.timestamp);
    }
}

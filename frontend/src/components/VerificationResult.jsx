import React from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  CheckCircle,
  ContentCopy,
  OpenInNew,
  Download,
  Verified,
} from "@mui/icons-material";

const VerificationResult = ({ result, onReset, title = "Document Verified" }) => {
  const {
    hash,
    signer,
    timestamp,
    transactionHash,
  } = result;

  // Format the timestamp to readable date
  const formatDate = (timestamp) => {
    return new Date(Number(timestamp) * 1000).toLocaleString();
  };

  // Copy to clipboard function
  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  // Generate block explorer URL based on the network
  const getBlockExplorerUrl = (txHash) => {
    // For localhost/hardhat network, we don't have a block explorer
    // For other networks, this should be configurable
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    if (isLocalhost) {
      // For local development, we could return null or a placeholder
      return null;
    }
    
    // Default to Sepolia for now, but this should be dynamic based on the actual network
    return `https://sepolia.etherscan.io/tx/${txHash}`;
  };
  
  // Check if transaction hash is valid (not 0x0)
  const isValidTransactionHash = (hash) => {
    return hash && hash !== "0x0000000000000000000000000000000000000000000000000000000000000000";
  };

  // Download verification report
  const downloadVerificationReport = () => {
    const report = {
      documentHash: hash,
      signer: signer,
      signedAt: formatDate(timestamp),
      transactionHash: isValidTransactionHash(transactionHash) ? transactionHash : "Not available",
      verifiedAt: new Date().toLocaleString(),
      network: "Local Hardhat Network", // This should be dynamic based on actual network
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `verification-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ marginTop: 3 }}>
      <Paper
        elevation={2}
        sx={{
          padding: 3,
          textAlign: "left",
          border: "2px solid",
          borderColor: "success.main",
        }}
      >
        {/* Success Header */}
        <Box sx={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
          <CheckCircle sx={{ fontSize: 32, color: "success.main", marginRight: 2 }} />
          <Typography variant="h5" color="success.main">
            {title}
          </Typography>
          <Chip
            icon={<Verified />}
            label="Blockchain Verified"
            color="success"
            sx={{ marginLeft: "auto" }}
          />
        </Box>

        {/* Document Details */}
        <Typography variant="h6" gutterBottom>
          Document Details
        </Typography>

        <Box sx={{ marginBottom: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Document Hash
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", marginTop: 0.5 }}>
            <Typography variant="body1" sx={{ fontFamily: "monospace", wordBreak: "break-all" }}>
              {hash}
            </Typography>
            <Tooltip title="Copy hash">
              <IconButton
                size="small"
                onClick={() => copyToClipboard(hash, "hash")}
                sx={{ marginLeft: 1 }}
              >
                <ContentCopy fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Box sx={{ marginBottom: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Signer Address
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", marginTop: 0.5 }}>
            <Typography variant="body1" sx={{ fontFamily: "monospace" }}>
              {signer}
            </Typography>
            <Tooltip title="Copy address">
              <IconButton
                size="small"
                onClick={() => copyToClipboard(signer, "address")}
                sx={{ marginLeft: 1 }}
              >
                <ContentCopy fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Box sx={{ marginBottom: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Signed At
          </Typography>
          <Typography variant="body1">
            {formatDate(timestamp)}
          </Typography>
        </Box>

        <Box sx={{ marginBottom: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Transaction Hash
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", marginTop: 0.5 }}>
            <Typography
              variant="body1"
              sx={{
                fontFamily: "monospace",
                wordBreak: "break-all",
                color: isValidTransactionHash(transactionHash) ? "text.primary" : "text.secondary"
              }}
            >
              {isValidTransactionHash(transactionHash) ? transactionHash : "Not available"}
            </Typography>
            {isValidTransactionHash(transactionHash) && (
              <>
                <Tooltip title="Copy transaction hash">
                  <IconButton
                    size="small"
                    onClick={() => copyToClipboard(transactionHash, "transaction")}
                    sx={{ marginLeft: 1 }}
                  >
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </Tooltip>
                {getBlockExplorerUrl(transactionHash) && (
                  <Tooltip title="View on block explorer">
                    <IconButton
                      size="small"
                      href={getBlockExplorerUrl(transactionHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ marginLeft: 0.5 }}
                    >
                      <OpenInNew fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </>
            )}
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: "flex", gap: 2, marginTop: 3 }}>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={downloadVerificationReport}
          >
            Download Report
          </Button>
          <Button variant="contained" onClick={onReset}>
            Verify Another Document
          </Button>
        </Box>

        {/* Verification Note */}
        <Box sx={{ marginTop: 3, padding: 2, backgroundColor: "grey.50", borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Note:</strong> This verification confirms that the document hash exists on the blockchain 
            and was signed by the specified address at the recorded time. The verification is cryptographically 
            secure and tamper-proof.
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default VerificationResult;
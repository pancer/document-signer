import React, { useState, useCallback } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import {
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
} from "@mui/material";
import { addPdfLogoWatermark } from "./watermark";
import { useDocumentContract } from "./hooks/useContract";
import DocumentVerifier from "./components/DocumentVerifier";
import DocumentSearch from "./components/DocumentSearch";
import FileUpload from "./components/FileUpload";

function App() {
  const { isConnected, chain, address } = useAccount();
  const contractAddress = import.meta.env.VITE_REACT_APP_CONTRACT_ADDRESS;
  const [fileHash, setFileHash] = useState("");
  const [error, setError] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [currentTab, setCurrentTab] = useState(0); // 0 for signing, 1 for verification, 2 for search
  const [isDownloadTriggered, setIsDownloadTriggered] = useState(false);

  const {
    signDocument,
    isSigning,
    isConfirming,
    isConfirmed,
    transactionHash,
    receipt,
    writeError,
  } = useDocumentContract("");

  const buildWatermarkText = useCallback((onChainReference) => {
    const lines = [
      `File hash: ${onChainReference.documentHash}`,
      `Tx hash: ${onChainReference.transactionHash}`,
      `Block: ${onChainReference.blockNumber}`,
      `Chain ID: ${onChainReference.chainId}`,
      `Contract: ${onChainReference.contractAddress}`,
      onChainReference.signer ? `Signer: ${onChainReference.signer}` : null,
    ].filter(Boolean);

    return lines.join("\n");
  }, []);

  const downloadFile = useCallback(async (file, watermarkText) => {
    try {
      const blob = await addPdfLogoWatermark(file, watermarkText);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const splitFileName = file.name.split(".");
      const fileExtension = splitFileName.length > 1 ? splitFileName.pop() : "pdf";
      const fileNameWithoutExtension = splitFileName.join(".");
      a.download = `${fileNameWithoutExtension}-signed.${fileExtension}`;
      a.click();
      URL.revokeObjectURL(url);
      setUploadedFile(null);
      setFileHash("");
      setIsDownloadTriggered(false);
    } catch (err) {
      setError(err.message);
      setIsDownloadTriggered(false);
    }
  }, []);

  // Hash file function
  const hashFile = async (file) => {
    try {
      console.log("DEBUG - Signing file:", file.name, "Size:", file.size);
      setError(null);
      const arrayBuffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      
      // Format as proper bytes32 for the contract (add 0x prefix)
      const formattedHash = `0x${hashHex}`;
      
      console.log("DEBUG - Signing calculated hashHex:", hashHex);
      console.log("DEBUG - Signing formattedHash:", formattedHash);

      setFileHash(formattedHash);
      return formattedHash;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // After confirmation, use receipt details to create a signed receipt PDF.
  React.useEffect(() => {
    if (!isConfirmed || !uploadedFile || !fileHash || !receipt || isDownloadTriggered) {
      return;
    }

    const watermarkText = buildWatermarkText({
      documentHash: fileHash,
      transactionHash: transactionHash || receipt.transactionHash,
      blockNumber: receipt.blockNumber?.toString() || "N/A",
      chainId: chain?.id?.toString() || "N/A",
      contractAddress: contractAddress || "N/A",
      signer: address || null,
    });

    setIsDownloadTriggered(true);
    downloadFile(uploadedFile, watermarkText);
  }, [
    isConfirmed,
    uploadedFile,
    fileHash,
    receipt,
    transactionHash,
    chain,
    address,
    contractAddress,
    isDownloadTriggered,
    buildWatermarkText,
    downloadFile,
  ]);

  // Handle signing errors
  React.useEffect(() => {
    if (writeError) {
      // Reset state on signing error
      setUploadedFile(null);
      setFileHash("");
      setIsDownloadTriggered(false);
    }
  }, [writeError]);

  const handleSignDocument = async (hash) => {
    try {
      setError(null);
      signDocument(hash);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFileUpload = (file) => {
    if (file) {
      // Store file without hashing immediately
      setUploadedFile(file);
      setFileHash("");
      setIsDownloadTriggered(false);
      
      // Calculate hash to initiate signing
      hashFile(file).then(formattedHash => {
        handleSignDocument(formattedHash);
      }).catch(err => {
        setError(`Failed to process file: ${err.message}`);
        setUploadedFile(null);
      });
    }
  };


  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  return (
    <Container maxWidth="md">
      <Paper
        elevation={3}
        sx={{ padding: 4, marginTop: 5, textAlign: "center" }}
      >
        <Typography variant="h4" gutterBottom>
          Document Signing DApp
        </Typography>

        {/* RainbowKit Connect Button */}
        <Box sx={{ marginBottom: 3 }}>
          <ConnectButton />
        </Box>

        {/* Chain Info */}
        {isConnected && (
          <Box sx={{ marginBottom: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Connected to: {chain?.name}
            </Typography>
          </Box>
        )}

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ marginBottom: 2 }}>
            {error}
          </Alert>
        )}

        {/* Transaction Status */}
        {(isSigning || isConfirming) && (
          <Box sx={{ display: 'flex', justifyContent: 'center', marginBottom: 2 }}>
            <CircularProgress />
            <Typography sx={{ marginLeft: 2 }}>
              {isSigning ? 'Signing...' : 'Confirming...'}
            </Typography>
          </Box>
        )}

        {writeError && (
          <Alert severity="error" sx={{ marginBottom: 2 }}>
            Transaction failed: {writeError.message.includes('AlreadySigned')
              ? 'This document has already been signed. Each document can only be signed once.'
              : writeError.message}
          </Alert>
        )}

        {/* Tabs for switching between signing and verification */}
        {isConnected && (
          <Box sx={{ marginTop: 3 }}>
            <Tabs
              value={currentTab}
              onChange={handleTabChange}
              centered
              sx={{ marginBottom: 3 }}
            >
              <Tab label="Sign Document" />
              <Tab label="Verify Document" />
              <Tab label="Search Document" />
            </Tabs>

            {/* Tab Content */}
            {currentTab === 0 && (
              <Box>
                {/* File Upload Section */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="h6">Upload a Document</Typography>
                  <FileUpload
                    onFileSelect={handleFileUpload}
                    disabled={isSigning || isConfirming}
                  />

                  {fileHash && (
                    <Box sx={{ textAlign: "left", marginTop: 2 }}>
                      <Typography variant="body1" sx={{ wordBreak: "break-all" }}>
                        <b>File Hash:</b> {fileHash}
                      </Typography>
                    </Box>
                  )}
                </Box>

              </Box>
            )}

            {currentTab === 1 && (
              <DocumentVerifier />
            )}

            {currentTab === 2 && (
              <DocumentSearch />
            )}
          </Box>
        )}
      </Paper>
    </Container>
  );
}

export default App;

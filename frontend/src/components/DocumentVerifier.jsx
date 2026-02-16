import React, { useState, useCallback } from "react";
import {
  Box,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Container,
} from "@mui/material";
import { CloudUpload, CheckCircle, Error, HourglassEmpty } from "@mui/icons-material";

// Import components we'll create
import ProcessingIndicator from "./ProcessingIndicator";
import VerificationResult from "./VerificationResult";
import FileUpload from "./FileUpload";

// Import the verification function and hook
import { verifyDocumentDirect, useDocumentVerification } from "../hooks/useContract";

const DocumentVerifier = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [fileHash, setFileHash] = useState("");
  const [verificationState, setVerificationState] = useState("idle"); // idle, processing, verified, notFound, error
  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const { isVerifying, exists, document, isLoading } = useDocumentVerification(null);

  // Calculate SHA-256 hash of the file
  const calculateFileHash = async (file) => {
    try {
      setError(null);
      const arrayBuffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      
      // Format as proper bytes32 for the contract (add 0x prefix)
      const formattedHash = `0x${hashHex}`;
      return { hashHex, formattedHash };
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Handle file verification
  const handleFileVerification = async (file) => {
    if (!file) return;
    
    // Validate file type
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.");
      return;
    }

    // Validate file size (50MB limit)
    if (file.size > 50 * 1024 * 1024) {
      setError("File size must be less than 50MB.");
      return;
    }

    try {
      setUploadedFile(file);
      setVerificationState("processing");
      
      // Calculate file hash
      const { hashHex, formattedHash } = await calculateFileHash(file);
      console.log("DEBUG - Calculated hashHex:", hashHex);
      console.log("DEBUG - Formatted hash:", formattedHash);
      
      // Use the verifyDocumentDirect function which should handle the contract calls properly
      try {
        const { verifyDocumentDirect } = await import('../hooks/useContract');
        const result = await verifyDocumentDirect(formattedHash);
        
        if (result && result.exists) {
          setVerificationResult({
            hash: hashHex,
            signer: result.signer,
            timestamp: result.timestamp,
            transactionHash: result.transactionHash,
          });
          setVerificationState("verified");
        } else {
          setVerificationState("notFound");
        }
      } catch (err) {
        setError(err.message || "Verification failed. Please try again.");
        setVerificationState("error");
      }
    } catch (err) {
      setError(err.message);
      setVerificationState("error");
    }
  };

  // Handle file input change
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      handleFileVerification(file);
    }
  };

  // Handle drag and drop
  const handleDragOver = useCallback((event) => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((event) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((event) => {
    event.preventDefault();
    setIsDragging(false);
    
    const file = event.dataTransfer.files[0];
    if (file) {
      handleFileVerification(file);
    }
  }, []);

  // Reset verification state
  const resetVerification = () => {
    setUploadedFile(null);
    setFileHash("");
    setVerificationState("idle");
    setVerificationResult(null);
    setError(null);
  };

  return (
    <Container maxWidth="md">
      <Paper
        elevation={3}
        sx={{ padding: 4, marginTop: 3, textAlign: "center" }}
      >
        <Typography variant="body1" color="text.secondary" sx={{ marginBottom: 3 }}>
          Upload a PDF document to verify if it has been signed on the blockchain
        </Typography>

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ marginBottom: 2 }}>
            {error}
          </Alert>
        )}

        {/* File Upload Area */}
        {verificationState === "idle" && (
          <FileUpload
            onFileSelect={handleFileVerification}
            disabled={false}
          />
        )}

        {/* Processing State */}
        {verificationState === "processing" && (
          <ProcessingIndicator />
        )}

        {/* Verification Results */}
        {verificationState === "verified" && (
          <VerificationResult
            result={verificationResult}
            onReset={resetVerification}
          />
        )}

        {/* Not Found State */}
        {verificationState === "notFound" && (
          <Box sx={{ marginTop: 3 }}>
            <Error sx={{ fontSize: 48, color: "error.main", marginBottom: 2 }} />
            <Typography variant="h6" color="error" gutterBottom>
              Document Not Found
            </Typography>
            <Typography variant="body1" sx={{ marginBottom: 2 }}>
              This document has not been signed on the blockchain.
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ marginBottom: 3 }}>
              Please verify you're using the original document that was signed.
            </Typography>
            <Button variant="contained" onClick={resetVerification}>
              Verify Another Document
            </Button>
          </Box>
        )}

        {/* Error State */}
        {verificationState === "error" && (
          <Box sx={{ marginTop: 3 }}>
            <Error sx={{ fontSize: 48, color: "error.main", marginBottom: 2 }} />
            <Typography variant="h6" color="error" gutterBottom>
              Verification Failed
            </Typography>
            <Typography variant="body1" sx={{ marginBottom: 3 }}>
              An error occurred during verification. Please try again.
            </Typography>
            <Button variant="contained" onClick={resetVerification}>
              Try Again
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default DocumentVerifier;
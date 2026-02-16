import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  Paper,
  TextField,
  CircularProgress,
} from "@mui/material";
import { useDocumentContract, verifyDocumentDirect } from "../hooks/useContract";
import VerificationResult from "./VerificationResult";

const DocumentSearch = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [formattedSearchQuery, setFormattedSearchQuery] = useState("");
  const [error, setError] = useState(null);
  const [verificationResult, setVerificationResult] = useState(null);
  const [showDetailedReport, setShowDetailedReport] = useState(false);
  const [searchCompleted, setSearchCompleted] = useState(false);
  const [documentExists, setDocumentExists] = useState(false);

  const {
    document: documentDetails,
    exists,
    isSigning,
    isConfirming,
    isConfirmed,
    isLoadingDocument,
    writeError,
    refetch,
  } = useDocumentContract(formattedSearchQuery);

  // Update search state when loading changes
  useEffect(() => {
    if (!isLoadingDocument && formattedSearchQuery) {
      setSearchCompleted(true);
      setDocumentExists(!!exists);
    }
  }, [isLoadingDocument, formattedSearchQuery, exists]);

  // Fetch transaction hash when document is found
  useEffect(() => {
    const fetchTransactionHash = async () => {
      if (documentDetails && formattedSearchQuery && exists) {
        try {
          const result = await verifyDocumentDirect(formattedSearchQuery);
          if (result && result.exists) {
            setVerificationResult({
              hash: formattedSearchQuery.replace('0x', ''), // Remove 0x prefix for display
              signer: result.signer,
              timestamp: result.timestamp,
              transactionHash: result.transactionHash,
            });
            setShowDetailedReport(true);
          }
        } catch (err) {
          console.error("Error fetching transaction hash:", err);
          // Still show basic details if transaction hash fetch fails
          setVerificationResult({
            hash: formattedSearchQuery.replace('0x', ''),
            signer: documentDetails[0],
            timestamp: documentDetails[1],
            transactionHash: "0x0000000000000000000000000000000000000000000000000000000000000000",
          });
          setShowDetailedReport(true);
        }
      }
    };

    fetchTransactionHash();
  }, [documentDetails, formattedSearchQuery, exists]);

  const handleSearchByHash = () => {
    if (!searchQuery) return;
    // Reset previous results
    setVerificationResult(null);
    setShowDetailedReport(false);
    setSearchCompleted(false);
    setDocumentExists(false);
    setError(null);
    
    // Format the search query with 0x prefix if not already present
    const formattedQuery = searchQuery.startsWith('0x') ? searchQuery : `0x${searchQuery}`;
    setFormattedSearchQuery(formattedQuery);
    // Use setTimeout to ensure the state is updated before refetch
    setTimeout(() => refetch(), 100);
  };

  // Reset search to allow new search
  const resetSearch = () => {
    setSearchQuery("");
    setFormattedSearchQuery("");
    setVerificationResult(null);
    setShowDetailedReport(false);
    setSearchCompleted(false);
    setDocumentExists(false);
    setError(null);
  };

  return (
    <Box>
      {/* Search Section */}
      <Typography variant="h6" sx={{ marginTop: 3 }}>
        Search Document
      </Typography>

      <TextField
        label="Search by Hash"
        variant="outlined"
        fullWidth
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{ marginBottom: 2, width: "500px" }}
      />
      <Box sx={{ display: "flex", gap: "8px" }}>
        <Button
          variant="contained"
          onClick={handleSearchByHash}
          disabled={!searchQuery || isLoadingDocument}
        >
          Search by Hash
        </Button>
      </Box>

      {/* Loading State */}
      {isLoadingDocument && (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}>
          <CircularProgress />
          <Typography sx={{ marginLeft: 2 }}>
            Searching...
          </Typography>
        </Box>
      )}

      {/* Document Details */}
      {showDetailedReport && verificationResult ? (
        <VerificationResult
          result={verificationResult}
          onReset={resetSearch}
          title="Hash Found"
        />
      ) : null}

      {/* Not Found State */}
      {searchCompleted && !isLoadingDocument && !documentExists && formattedSearchQuery && (
        <Paper
          elevation={2}
          sx={{ padding: 3, marginTop: 3, textAlign: "center", border: "2px solid", borderColor: "error.main" }}
        >
          <Typography variant="h6" color="error" gutterBottom>
            Hash Not Found
          </Typography>
          <Typography variant="body1" sx={{ marginBottom: 2 }}>
            The document hash you searched for was not found on the blockchain.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ marginBottom: 3 }}>
            Please verify that you have entered the correct hash.
          </Typography>
          <Button variant="contained" onClick={resetSearch}>
            Search Another Hash
          </Button>
        </Paper>
      )}

      {/* Error Display */}
      {error && (
        <Typography color="error" sx={{ marginTop: 2 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default DocumentSearch;
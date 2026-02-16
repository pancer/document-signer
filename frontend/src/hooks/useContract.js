import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { useState } from 'react';
import { contractABI } from '../contractABI';

const contractAddress = import.meta.env.VITE_REACT_APP_CONTRACT_ADDRESS;

export const useDocumentContract = (hashId) => {
  // Read: Get document by hash
  const { data: document, isLoading: isLoadingDocument, refetch } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: 'getDocument',
    args: hashId ? [hashId] : undefined,
    query: {
      enabled: !!hashId,
    },
  });

  // Read: Check if document exists
  const { data: exists, isLoading: isLoadingExists } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: 'exists',
    args: hashId ? [hashId] : undefined,
    query: {
      enabled: !!hashId,
    },
  });

  // Write: Sign document
  const { data: txHash, writeContract, isPending: isSigning, error: writeError } = useWriteContract();

  const { data: receipt, isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  const handleSignDocument = (docHash) => {
    writeContract({
      address: contractAddress,
      abi: contractABI,
      functionName: 'signDocument',
      args: [docHash],
      gas: 1000000, // Set a reasonable gas limit
    });
  };

  return {
    document,
    isLoadingDocument,
    exists,
    isLoadingExists,
    signDocument: handleSignDocument,
    isSigning,
    isConfirming,
    isConfirmed,
    transactionHash: txHash,
    receipt,
    writeError,
    refetch,
  };
};

// New hook for document verification
export const useDocumentVerification = (hash) => {
  // State for verification
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState(null);

  // Check if document exists
  const { data: exists, isLoading: isLoadingExists } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: 'exists',
    args: hash ? [hash] : undefined,
    query: {
      enabled: !!hash,
    },
  });
  
  console.log("DEBUG - hook setup - contractAddress:", contractAddress);
  console.log("DEBUG - hook setup - hash:", hash);
  console.log("DEBUG - hook setup - exists:", exists);

  // Get document details
  const { data: document, isLoading: isLoadingDocument } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: 'getDocument',
    args: hash ? [hash] : undefined,
    query: {
      enabled: !!hash && !!exists,
    },
  });

  // Verify document function - use direct contract calls
  const verifyDocument = async (hashToVerify) => {
    try {
      console.log("DEBUG - verifyDocument called with:", hashToVerify);
      setIsVerifying(true);
      setVerificationError(null);

      // Get the public client to make direct calls
      const { usePublicClient } = await import('wagmi');
      const publicClient = usePublicClient();
      
      console.log("DEBUG - making direct contract call to:", contractAddress);
      
      // Make direct contract calls
      const existsResult = await publicClient.readContract({
        address: contractAddress,
        abi: contractABI,
        functionName: 'exists',
        args: [hashToVerify],
      });
      
      console.log("DEBUG - direct exists result:", existsResult);
      
      let documentResult = null;
      let transactionHash = null;
      
      if (existsResult) {
        documentResult = await publicClient.readContract({
          address: contractAddress,
          abi: contractABI,
          functionName: 'getDocument',
          args: [hashToVerify],
        });
        console.log("DEBUG - direct document result:", documentResult);
        
        // Query the DocumentSigned events to get the transaction hash
        try {
          const events = await publicClient.getContractEvents({
            address: contractAddress,
            abi: contractABI,
            eventName: 'DocumentSigned',
            args: {
              docHash: hashToVerify
            },
            fromBlock: 0n, // Search from the beginning
            toBlock: 'latest'
          });
          
          console.log("DEBUG - DocumentSigned events found:", events);
          
          if (events && events.length > 0) {
            // Get the transaction hash from the first (and should be only) event
            transactionHash = events[0].transactionHash;
            console.log("DEBUG - Found transaction hash:", transactionHash);
          } else {
            console.log("DEBUG - No DocumentSigned events found for this hash");
          }
        } catch (eventError) {
          console.log("DEBUG - Error querying events:", eventError);
          // If we can't get the transaction hash, we'll continue without it
        }
      }

      const result = {
        signer: documentResult?.[0] || null,
        timestamp: documentResult?.[1] || null,
        transactionHash: transactionHash || "0x0000000000000000000000000000000000000000000000000000000000000000",
        exists: !!existsResult,
      };
      
      console.log("DEBUG - returning result:", result);
      return result;
    } catch (error) {
      console.log("DEBUG - error in verifyDocument:", error);
      setVerificationError(error.message);
      throw error;
    } finally {
      setIsVerifying(false);
    }
  };

  return {
    verifyDocument,
    isVerifying,
    verificationError,
    exists,
    document,
    isLoading: isLoadingExists || isLoadingDocument,
  };
};

// Standalone function for direct document verification (not a hook)
export const verifyDocumentDirect = async (hashToVerify) => {
  try {
    console.log("DEBUG - verifyDocumentDirect called with:", hashToVerify);
    
    // Get the public client
    const { createPublicClient, http } = await import('viem');
    
    // Create a public client instance
    const publicClient = createPublicClient({
      transport: http(import.meta.env.VITE_REACT_APP_RPC_URL || 'http://localhost:8545'),
    });
    
    console.log("DEBUG - making direct contract call to:", contractAddress);
    
    // Make direct contract calls
    const existsResult = await publicClient.readContract({
      address: contractAddress,
      abi: contractABI,
      functionName: 'exists',
      args: [hashToVerify],
    });
    
    console.log("DEBUG - direct exists result:", existsResult);
    
    let documentResult = null;
    let transactionHash = null;
    
    if (existsResult) {
      documentResult = await publicClient.readContract({
        address: contractAddress,
        abi: contractABI,
        functionName: 'getDocument',
        args: [hashToVerify],
      });
      console.log("DEBUG - direct document result:", documentResult);
      
      // Query the DocumentSigned events to get the transaction hash
      try {
        const events = await publicClient.getContractEvents({
          address: contractAddress,
          abi: contractABI,
          eventName: 'DocumentSigned',
          args: {
            docHash: hashToVerify
          },
          fromBlock: 0n, // Search from the beginning
          toBlock: 'latest'
        });
        
        console.log("DEBUG - DocumentSigned events found:", events);
        
        if (events && events.length > 0) {
          // Get the transaction hash from the first (and should be only) event
          transactionHash = events[0].transactionHash;
          console.log("DEBUG - Found transaction hash:", transactionHash);
        } else {
          console.log("DEBUG - No DocumentSigned events found for this hash");
        }
      } catch (eventError) {
        console.log("DEBUG - Error querying events:", eventError);
        // If we can't get the transaction hash, we'll continue without it
      }
    }

    const result = {
      signer: documentResult?.[0] || null,
      timestamp: documentResult?.[1] || null,
      transactionHash: transactionHash || "0x0000000000000000000000000000000000000000000000000000000000000000",
      exists: !!existsResult,
    };
    
    console.log("DEBUG - returning result:", result);
    return result;
  } catch (error) {
    console.log("DEBUG - error in verifyDocumentDirect:", error);
    throw error;
  }
};

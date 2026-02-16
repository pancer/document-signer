import React from "react";
import { Box, Typography, Stepper, Step, StepLabel, CircularProgress } from "@mui/material";
import { HourglassEmpty, Fingerprint, Search, CheckCircle } from "@mui/icons-material";

const ProcessingIndicator = () => {
  const steps = [
    { label: "Reading file", icon: <HourglassEmpty /> },
    { label: "Calculating hash", icon: <Fingerprint /> },
    { label: "Checking blockchain", icon: <Search /> },
    { label: "Retrieving details", icon: <CheckCircle /> },
  ];

  return (
    <Box sx={{ marginTop: 3, textAlign: "center" }}>
      <CircularProgress size={48} sx={{ marginBottom: 3, color: "primary.main" }} />
      
      <Typography variant="h6" gutterBottom>
        Verifying Document...
      </Typography>
      
      <Typography variant="body2" color="text.secondary" sx={{ marginBottom: 3 }}>
        Please wait while we verify your document on the blockchain
      </Typography>

      <Stepper activeStep={-1} alternativeLabel sx={{ marginTop: 3 }}>
        {steps.map((step, index) => (
          <Step key={index}>
            <StepLabel
              icon={
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {step.icon}
                </Box>
              }
            >
              {step.label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>

      <Typography variant="caption" color="text.secondary" sx={{ marginTop: 2, display: "block" }}>
        This usually takes 3-5 seconds
      </Typography>
    </Box>
  );
};

export default ProcessingIndicator;
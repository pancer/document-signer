import React, { useState, useCallback } from "react";
import { Box, Typography } from "@mui/material";
import { CloudUpload } from "@mui/icons-material";

const FileUpload = ({ onFileSelect, disabled = false, accept = ".pdf" }) => {
  const [isDragging, setIsDragging] = useState(false);

  // Handle drag and drop
  const handleDragOver = useCallback((event) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((event) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((event) => {
    event.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const file = event.dataTransfer.files[0];
    if (file) {
      onFileSelect(file);
    }
  }, [disabled, onFileSelect]);

  // Handle file input change
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <Box
      sx={{
        border: `2px dashed ${isDragging ? "primary.main" : "grey.300"}`,
        borderRadius: 2,
        padding: 4,
        marginTop: 3,
        backgroundColor: isDragging ? "action.hover" : "transparent",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.2s ease-in-out",
        opacity: disabled ? 0.6 : 1,
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && document.getElementById("file-input").click()}
    >
      <CloudUpload sx={{ fontSize: 48, color: "grey.400", marginBottom: 2 }} />
      <Typography variant="h6" gutterBottom>
        Drag & Drop PDF file here
      </Typography>
      <Typography variant="body2" color="text.secondary">
        or click to browse
      </Typography>
      <input
        id="file-input"
        type="file"
        accept={accept}
        hidden
        onChange={handleFileChange}
        disabled={disabled}
      />
    </Box>
  );
};

export default FileUpload;
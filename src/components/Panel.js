import React, { useContext, useEffect } from 'react';
import { CodeEditorContext } from '../provider/codeEditorProvider';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

const Panel = () => {
  const { setOutput, code, inputValue, setInput, socket, language } = useContext(CodeEditorContext);
  const handleChange = (e) => {
    setInput(e.target.value)
    socket.emit('inputChange', e.target.value);
  };

  useEffect(() => {
    // Listen for code changes from the server
    socket.on('inputChange', (newinput) => {
      // console.log("inputchange processed");
      setInput(newinput);
    });
  }, []);

  const handleRun = async () => {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || `http://${window.location.hostname}:5000`;
      const response = await fetch(`${backendUrl}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,             // code string from editor
          language: language,     // selected language
          inputValue: inputValue,      // optional input (from an input field)
        }),
      });

      const data = await response.json();
      console.log("Output:", data.output);

      socket.emit('outputChange', data.output); // broadcast to room
      setOutput(data.output);                   // local display
    } catch (error) {
      console.error("Execution error:", error);
      setOutput("Error: Unable to run the code.");
    }
  };


  return (
    <div>
      <Box display="flex" alignItems="stretch" alignContent="center" marginTop={'32px'}>
        <TextField
          id="standard-basic"
          label="Input"

          rows={1}
          fullWidth
          variant="outlined"
          // margin="normal"
          value={inputValue}
          onChange={handleChange}
          sx={{
            marginTop: '8px',
            borderRadius: 0
          }}
        />

        <Button
          variant="contained"
          onClick={handleRun}
          margin="normal"
          sx={{
            borderRadius: 0,
            height: '100%',
            marginLeft: '8px',
            marginTop: '16.5px'
          }}
        >
          Run
        </Button>
      </Box>
    </div>
  );
};

export default Panel;
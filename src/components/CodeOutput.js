import React, { useContext, useEffect } from 'react';
import { CodeEditorContext } from '../provider/codeEditorProvider';
import Paper from '@mui/material/Paper';

const CodeOutput = () => {
  const { output, setOutput, socket } = useContext(CodeEditorContext);

  useEffect(() => {
  const handleOutputChange = (newout) => {
    setOutput(newout);
  };

  socket.on('outputChange', handleOutputChange);

  return () => {
    socket.off('outputChange', handleOutputChange);
  };
}, [socket]);


  return (
    <div className='codeOutputContainer'>  
      <Paper elevation={1} style={{ color: "white", textAlign: 'left', marginTop:'8px', padding: '8px', backgroundColor: '#000000', borderRadius: 0 }}>
        <pre style={{ whiteSpace: 'pre-wrap', marginLeft: 0, flexGrow: 1 }}>
          {output}
        </pre>
      </Paper>
    </div>
  );
};

export default CodeOutput;

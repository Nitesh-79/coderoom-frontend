import React from 'react';
import { io } from 'socket.io-client';
import Peer from 'peerjs';
import { useContext, useEffect } from 'react';
import { CodeEditorContext } from '../provider/codeEditorProvider';
import './userlist.css';



function UserList() {

  const { ROOM_ID, socket } = useContext(CodeEditorContext);
  // console.log(socket.id);

  useEffect(() => {
    // 1. Join the room immediately for code syncing
    socket.emit('joinRoom', { roomId: ROOM_ID, userId: socket.id });

    const videoGrid = document.getElementById('video-grid');
    const myVideo = document.createElement('video')
    myVideo.muted = true;

    const backendUrl = process.env.REACT_APP_BACKEND_URL || `http://${window.location.hostname}:5000`;
    const peerHost = new URL(backendUrl).hostname;
    const peerPort = new URL(backendUrl).port || (backendUrl.startsWith('https') ? 443 : 80);

    const myPeer = new Peer(undefined, {
      host: peerHost,
      port: peerPort,
      path: '/peerjs',
      secure: backendUrl.startsWith('https')
    });
    const peers = {}

    function connectToNewUser(userId, stream) {
      console.log("connecting to new user", userId);
      const call = myPeer.call(userId, stream)
      const video = document.createElement('video');
      video.setAttribute('style', 'width: 100%; height: 100%; object-fit: cover;');
      call.on('stream', userVideoStream => {
        addVideoStream(video, userVideoStream)
      })
      call.on('close', () => {
        video.remove();
      })

      peers[userId] = call
    }

    function addVideoStream(video, stream) {
      video.srcObject = stream
      video.addEventListener('loadedmetadata', () => {
        video.play()
      })
      videoGrid.append(video)
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      }).then(stream => {
        addVideoStream(myVideo, stream)

        myPeer.on('call', call => {
          call.answer(stream)
          const video = document.createElement('video')
          call.on('stream', userVideoStream => {
            addVideoStream(video, userVideoStream)
          })
        })

        socket.on('user-connected', userId => {
          connectToNewUser(userId, stream)
        })
      }).catch(err => {
        console.error("Failed to get local stream", err);
      });
    } else {
      console.warn("navigator.mediaDevices.getUserMedia is not supported on this browser or origin.");
    }

    socket.on('user-disconnected', userId => {
      if (peers[userId]) peers[userId].close()
    })

    myPeer.on('open', id => {
      console.log("peer open with id", id);
      // Re-join with the actual Peer ID for video functionality
      socket.emit('joinRoom', { roomId: ROOM_ID, userId: id });
    })

  }, []);

  return (
    <div className="user-list">
      <div id="video-grid"></div>
    </div>
  );
}

export default UserList;
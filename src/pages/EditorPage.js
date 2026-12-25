import React, { useState, useRef, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import ACTIONS from "../Actions";
import Client from "../components/Client";
import Editor from "../components/Editor";
import { initSocket } from "../socket";
import { useLocation, useNavigate, Navigate, useParams } from "react-router-dom";

const EditorPage = () => {
  const socketRef = useRef(null);
  const codeRef = useRef("");
  const synced = useRef(false);
  const location = useLocation();
  const { roomId } = useParams();
  const username = location.state?.username;
  const navigate = useNavigate();
  const [clients,setClients] = useState([]);
  const [code,setCode] = useState("");
  const [ready,setReady] = useState(false);
  const [status,setStatus] = useState("Connecting…");

  useEffect(() => {
    if (!username) return;
    const socket = initSocket();
    socketRef.current = socket;
    const onConnect = () => {
      setStatus("Joining room…");
      socket.timeout(10000).emit(ACTIONS.JOIN, {
        roomId, username,
        ...(synced.current ? {resumeCode:codeRef.current} : {}),
      },(error,response) => {
        if (!socket.connected) return;
        if (error || !response?.ok) {
          setReady(false); setStatus(response?.error || "Room not available. Reconnecting…");
          if (error) { socket.disconnect(); socket.connect(); }
          return;
        }
        synced.current=true; setReady(true); setStatus("Connected");
      });
    };
    const onError = () => {
      setReady(false); setStatus("Connection interrupted — retrying automatically…");
    };
    socket.on("connect",onConnect);
    socket.on("connect_error",onError);
    socket.on("disconnect",() => { onError(); setClients([]); });
    socket.on(ACTIONS.JOINED,({clients:participants}) => setClients(participants || []));
    socket.on(ACTIONS.DISCONNECTED,({socketId}) => setClients(old => old.filter(client => client.socketId !== socketId)));
    socket.on(ACTIONS.CODE_CHANGE,({code:document}) => {
      if (typeof document !== "string") return;
      codeRef.current=document; setCode(document);
    });
    socket.connect();
    return () => { socket.removeAllListeners(); socket.disconnect(); socketRef.current=null; };
  },[roomId,username]);

  const onCodeChange = useCallback(document => {
    codeRef.current=document; setCode(document);
    if (socketRef.current?.connected) socketRef.current.emit(ACTIONS.CODE_CHANGE,{roomId,code:document});
  },[roomId]);

  async function copyRoomId() {
    try { await navigator.clipboard.writeText(roomId); toast.success("Room ID copied"); }
    catch { toast.error("Could not copy room ID"); }
  }
  async function copyInvite() {
    try { await navigator.clipboard.writeText(window.location.origin+"/?room="+encodeURIComponent(roomId)); toast.success("Invite link copied"); }
    catch { toast.error("Could not copy invite"); }
  }
  if (!username) return <Navigate to={"/?room="+encodeURIComponent(roomId)} replace />;
  return (
    <div className="mainWrap">
      <div className="aside">
        <div className="asideInner">
          <div className="logo"><img className="logoImage" src="/codexshareLogo.png" alt="CodeXShare Logo" />
            <div className="logoNameArea"><h1>CodeXShare</h1><span className="caption">Code. Collaborate. Build</span></div>
          </div>
          <p className={"connectionState "+(ready?"online":"offline")} role="status"><span aria-hidden="true">●</span> {status}</p>
          <h3>Connected People ({clients.length})</h3>
          <div className="clientsList">{clients.map(client => <Client key={client.socketId} username={client.username} />)}</div>
          <p className="roomCaption">Room ID: {roomId}</p>
        </div>
        <button className="btn copyBtn" onClick={copyRoomId}>Copy Room ID</button>
        <button className="btn copyBtn" style={{marginTop:8}} onClick={copyInvite}>Copy Invite Link</button>
        <button className="btn leaveBtn" onClick={()=>navigate("/")}>Leave Room</button>
      </div>
      <div className="editorWrap"><Editor code={code} ready={ready} onCodeChange={onCodeChange}/></div>
    </div>
  );
};
export default EditorPage;

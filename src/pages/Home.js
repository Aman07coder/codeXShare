import React, { useState } from "react";
import { v4 as uuidV4 } from "uuid";
import toast from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";


const Home = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [roomId, setRoomId] = useState(params.get("room") || "");
  const [username, setUsername] = useState("");
  const createNewRoom = (e) => {
    e.preventDefault();
    const id = uuidV4();
    setRoomId(id);
    toast.success("New Room Created Successfully");
  };

  const joinRoom = () => {
    if (!/^[a-zA-Z0-9_-]{3,128}$/.test(roomId.trim()) || !username.trim()) {
      toast.error("Room ID & username are required");
      return;
    }

    // Redirect
    navigate(`/editor/${roomId.trim()}`, {
      state: {
        username: username.trim().slice(0,60),
      },
    });
  };

  const handleInputEnter = (e) => {
    if (e.code === "Enter") {
      joinRoom();
    }
  };
  return (
    <div className="homePageWrapper">
      <div className="formWrapper">
        <div className="logoArea">
          <img
            className="homePageLogo"
            src="/codexshareLogo.png"
            alt="CodeXShare Logo"
          />
          <div className="logoNameArea">
            <h1>CodeXShare</h1>
            <span className="caption">Code. Collaborate. Build</span>
          </div>
        </div>

        <h4 className="mainLabel">Enter Joining Room Details</h4>
        <div className="inputGroup">
          <input
            type="text"
            className="inputBox"
            placeholder="Room ID"
            maxLength={128}
            onChange={(e) => setRoomId(e.target.value)}
            value={roomId}
            onKeyUp={handleInputEnter}
          />
          <input
            type="text"
            className="inputBox"
            placeholder="Your Name"
            maxLength={60}
            onChange={(e) => setUsername(e.target.value)}
            value={username}
            onKeyUp={handleInputEnter}
          />
          <button className="btn joinBtn" onClick={joinRoom}>
            Join
          </button>
          <span className="createInfo">
            Don't have an Invite? &nbsp;
            <button type="button" onClick={createNewRoom} className="createNewBtn">
              Create New Room
            </button>
          </span>
        </div>
      </div>
      <footer>
        <h4>
          👨‍💻 with ❤️ by &nbsp;
          <a href="https://github.com/Aman07coder">Aman Kumar</a>
        </h4>
      </footer>
    </div>
  );
};

export default Home;

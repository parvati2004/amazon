import React from "react";
import { useSelector } from "react-redux";
import { useFetchMe } from "../features/auth/useAuthHooks";

const Profile = () => {
  const auth = useSelector((s) => s.auth);

  // run query only if token exists
  useFetchMe(!!auth?.token);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <h2>Profile</h2>
      {auth?.user ? (
        <div>
          <p><strong>Name:</strong> {auth.user.name}</p>
          <p><strong>Email:</strong> {auth.user.email}</p>
          <p><strong>Role:</strong> {auth.user.role}</p>
        </div>
      ) : (
        <p>No user data — try logging in.</p>
      )}
    </div>
  );
};

export default Profile;

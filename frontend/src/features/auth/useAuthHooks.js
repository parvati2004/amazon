import { useMutation, useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { useDispatch } from "react-redux";
import { setCredentials, clearCredentials } from "./authSlice";

export const useRegister = () => {
  const dispatch = useDispatch();

  return useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/auth/register", payload);
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.success) {
        dispatch(setCredentials({ user: data.user, token: data.token }));
      }
    }
  });
};

export const useLogin = () => {
  const dispatch = useDispatch();

  return useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/auth/login", payload);
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.success) {
        dispatch(setCredentials({ user: data.user, token: data.token }));
      }
    }
  });
};

export const useFetchMe = (enabled = true) => {
  const dispatch = useDispatch();

  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await api.get("/api/auth/me");
      return res.data;
    },
    enabled,
    onSuccess: (data) => {
      if (data?.success && data.user) {
        const raw = localStorage.getItem("auth");
        const token = raw ? JSON.parse(raw)?.token : null;
        dispatch(setCredentials({ user: data.user, token }));
      }
    },
    onError: () => {
      dispatch(clearCredentials());
    }
  });
};

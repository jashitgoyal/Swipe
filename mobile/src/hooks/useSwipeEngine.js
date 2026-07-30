import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import { swipeService } from "../services/swipeService";

export function useSwipeEngine() {
  const token = useAuthStore(state => state.token);
  const apiBaseUrl = useAuthStore(state => state.apiBaseUrl);
  const queryClient = useQueryClient();
  const [jobIndex, setJobIndex] = useState(0);
  const [toastMsg, setToastMsg] = useState(null);

  const { data: jobs = [], isLoading: busy, refetch: loadFeed } = useQuery({
    queryKey: ["jobs", "feed"],
    queryFn: async () => {
      const data = await swipeService.getJobFeed(apiBaseUrl, token, 20);
      setJobIndex(0);
      return Array.isArray(data) ? data : [];
    },
    enabled: !!token,
    staleTime: 5 * 60 * 1000, 
  });

  const showToast = (action) => {
    setToastMsg(action);
    setTimeout(() => setToastMsg(null), 1200);
  };

  const swipeMutation = useMutation({
    mutationFn: ({ jobId, direction }) => swipeService.recordSwipe(apiBaseUrl, token, jobId, direction),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["jobs", "feed"] });
      const previousFeed = queryClient.getQueryData(["jobs", "feed"]);
      return { previousFeed };
    },
    onError: (err, vars, context) => {
      console.error("Swipe failed", err);
      if (context?.previousFeed) {
        queryClient.setQueryData(["jobs", "feed"], context.previousFeed);
      }
    }
  });

  const handleSwipe = (direction, swipeIdx) => {
    if (direction === "right") showToast("Applied 🎉");
    if (direction === "left") showToast("Passed ✋");

    const activeIdx = typeof swipeIdx === "number" ? swipeIdx : jobIndex;
    const job = jobs[activeIdx];
    if (!token || !job?.job_id) return;
    
    setJobIndex(activeIdx + 1);
    swipeMutation.mutate({ jobId: job.job_id, direction });
  };

  return { jobs, jobIndex, busy, toastMsg, loadFeed, handleSwipe };
}

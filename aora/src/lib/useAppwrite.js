import { useCallback, useEffect, useState } from "react";
import { getAppwriteErrorMessage } from "./appwrite";

const useAppwrite = (fn) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fn();
      setData(Array.isArray(res) ? res : []);
    } catch (error) {
      window.alert(getAppwriteErrorMessage(error, "load data"));
    } finally {
      setLoading(false);
    }
  }, [fn]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, refetch: fetchData };
};

export default useAppwrite;

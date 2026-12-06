import { useAuth } from "@shared/admin-auth/src/AuthContext";
import { Navigate, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import supabaseClient from "@/supabase";

export default function ProtectedRoute() {
  const { user, loading, logout } = useAuth();
  const { data: isAuthor, isPending, error } = useQuery({
    queryKey: ["author-access", user?.id],
    enabled: !!user && !loading,
    queryFn: async () => {
      const { data, error } = await supabaseClient.rpc("is_blog_author");
      if (error) throw error;
      return data === true;
    },
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });

  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (isPending) return <p>접근 권한 확인 중...</p>;
  if (error || !isAuthor) {
    return (
      <div className="p-8">
        <p role="alert">{error ? "접근 권한을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요." : "작성자 계정만 접근할 수 있습니다."}</p>
        <button onClick={() => { void logout().catch(() => window.alert("로그아웃하지 못했습니다. 다시 시도해 주세요.")); }}>로그아웃</button>
      </div>
    );
  }

  return <Outlet />;
}

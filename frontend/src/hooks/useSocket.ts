import { useSocket as useSocketContext } from '@/context/SocketContext';

interface UseSocketProps {
  userId?: string | null;
}

export function useSocket(props?: UseSocketProps) {
  const { socket, isConnected } = useSocketContext();
  return { socket, isConnected };
}

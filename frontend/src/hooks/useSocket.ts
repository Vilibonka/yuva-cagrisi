import { useSocket as useSocketContext } from '@/context/SocketContext';

interface UseSocketProps {
  userId?: string | null;
}

export function useSocket(_props?: UseSocketProps) {
  void _props;
  const { socket, isConnected } = useSocketContext();
  return { socket, isConnected };
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'USER' | 'ADMIN' | 'RESTAURANT_OWNER';
  phoneNumber?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isRestaurantOwner: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
  validateToken: () => boolean;
  initializeAuth: () => void;
  hasRole: (role: User['role']) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      isRestaurantOwner: false,
      isLoading: true,
      
      login: (token: string, user: User) => {
        set({
          token,
          user,
          isAuthenticated: true,
          isAdmin: user.role === 'ADMIN',
          isRestaurantOwner: user.role === 'RESTAURANT_OWNER',
          isLoading: false,
        });
      },
      
      logout: () => {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          isAdmin: false,
          isRestaurantOwner: false,
          isLoading: false,
        });
      },

      updateUser: (userData: Partial<User>) => {
        const state = get();
        if (state.user) {
          const updatedUser = { ...state.user, ...userData };
          set({
            user: updatedUser,
            isAdmin: updatedUser.role === 'ADMIN',
            isRestaurantOwner: updatedUser.role === 'RESTAURANT_OWNER',
          });
        }
      },
      
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      validateToken: () => {
        const state = get();
        if (!state.token || !state.user) {
          return false;
        }
        
        // Check if token is expired (basic check)
        try {
          const tokenData = JSON.parse(atob(state.token.split('.')[1]));
          const currentTime = Date.now() / 1000;
          if (tokenData.exp && tokenData.exp < currentTime) {
            // Token is expired, logout
            set({
              token: null,
              user: null,
              isAuthenticated: false,
              isAdmin: false,
              isRestaurantOwner: false,
              isLoading: false,
            });
            return false;
          }
          return true;
        } catch (error) {
          // Invalid token format, logout
          set({
            token: null,
            user: null,
            isAuthenticated: false,
            isAdmin: false,
            isRestaurantOwner: false,
            isLoading: false,
          });
          return false;
        }
      },

      hasRole: (role: User['role']) => {
        const state = get();
        return state.user?.role === role;
      },

      initializeAuth: () => {
        const state = get();
        if (state.token && state.user) {
          const isValid = state.validateToken();
          if (!isValid) {
            set({ isLoading: false });
          } else {
            set({ isLoading: false });
          }
        } else {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        isAdmin: state.isAdmin,
        isRestaurantOwner: state.isRestaurantOwner,
      }),
    }
  )
); 
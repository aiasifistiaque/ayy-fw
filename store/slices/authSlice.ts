import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
	token: string | null;
	user: Record<string, unknown> | null;
}

const getInitialToken = (): string | null => {
	if (typeof window === 'undefined') return null;
	return localStorage.getItem('token');
};

const initialState: AuthState = {
	token: getInitialToken(),
	user: null,
};

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		setCredentials: (state, action: PayloadAction<{ token: string; user: Record<string, unknown> | null }>) => {
			state.token = action.payload.token;
			state.user  = action.payload.user;
			localStorage.setItem('token', action.payload.token);
		},
		logout: (state) => {
			state.token = null;
			state.user  = null;
			localStorage.removeItem('token');
		},
	},
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

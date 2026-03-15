import axios from 'axios';
import type {
  Card,
  CardResponse,
  EnrollCardRequest,
  EnrollCardResponse,
  TransactionRequest,
  TransactionResponse,
  AnularTransactionRequest,
  AnularTransactionResponse
} from '../types';

const API_BASE_URL = 'http://localhost:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const cardService = {
  createCard: async (card: Card): Promise<CardResponse> => {
    const response = await apiClient.post<CardResponse>('/tarjeta', card);
    return response.data;
  },

  enrollCard: async (request: EnrollCardRequest): Promise<EnrollCardResponse> => {
    const response = await apiClient.post<EnrollCardResponse>('/tarjeta/enrolar', request);
    return response.data;
  },

  getCard: async (identificador: string): Promise<Card> => {
    const response = await apiClient.get<Card>(`/tarjeta?identificador=${identificador}`);
    return response.data;
  },

  deleteCard: async (identificador: string): Promise<{ codigo: string; mensaje: string }> => {
    const response = await apiClient.delete(`/tarjeta`, { data: { identificador } });
    return response.data;
  },
};

export const transactionService = {
  createTransaction: async (request: TransactionRequest): Promise<TransactionResponse> => {
    const response = await apiClient.post<TransactionResponse>('/transaccion', request);
    return response.data;
  },

  anularTransaction: async (request: AnularTransactionRequest): Promise<AnularTransactionResponse> => {
    const response = await apiClient.post<AnularTransactionResponse>('/transaccion/anular', request);
    return response.data;
  },
};

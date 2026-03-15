export type CardType = 'Crédito' | 'Débito';
export type CardStatus = 'CREADA' | 'Enrolada' | 'INACTIVA';
export type TransactionStatus = 'Aprobada' | 'Rechazada' | 'Anulada';

export interface Card {
  pan: string;
  titular: string;
  cedula: string;
  tipo: CardType;
  telefono: string;
  estado?: CardStatus;
  identificador?: string;
  numeroValidacion?: number;
}

export interface CardResponse {
  codigo: string;
  mensaje: string;
  numeroValidacion?: number;
  pan: string;
  identificador: string;
}

export interface EnrollCardRequest {
  identificador: string;
  numeroValidacion: number;
}

export interface EnrollCardResponse {
  codigo: string;
  mensaje: string;
  pan: string;
}

export interface TransactionRequest {
  identificador: string;
  numeroReferencia: string;
  totalCompra: number;
  direccionCompra: string;
}

export interface TransactionResponse {
  codigo: string;
  mensaje: string;
  estadoTransaccion: TransactionStatus;
  numeroReferencia: string;
}

export interface AnularTransactionRequest {
  identificador: string;
  numeroReferencia: string;
  totalCompra: number;
}

export interface AnularTransactionResponse {
  codigo: string;
  mensaje: string;
  numeroReferencia: string;
}

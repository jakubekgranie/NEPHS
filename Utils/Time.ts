function zeroFill(datePiece: number): string {
	return datePiece.toString().padStart(2, "0");
}

export default function getCurrentTimeString(): string {
	const date: Date = new Date();
	return `${zeroFill(date.getHours())}:${zeroFill(date.getMinutes())}:${zeroFill(date.getSeconds())} ${zeroFill(date.getDate())}.${zeroFill(date.getMonth())}.${date.getFullYear()}`;
}

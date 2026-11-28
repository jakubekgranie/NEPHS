export default function getCurrentTimeString(): string {
	const date: Date = new Date(),
        zeroFill: (datePiece: number) => string = 
            (datePiece) => datePiece.toString().padStart(2, "0");
	return `${zeroFill(date.getHours())}:${zeroFill(date.getMinutes())}:${zeroFill(date.getSeconds())} ${zeroFill(date.getDate())}.${zeroFill(date.getMonth())}.${date.getFullYear()}`;
}

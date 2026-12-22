CREATE TABLE `peminjaman` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`ruangan_id` integer NOT NULL,
	`tanggal` text NOT NULL,
	`jam_mulai` text NOT NULL,
	`jam_selesai` text NOT NULL,
	`keperluan` text NOT NULL,
	`status` text DEFAULT 'Menunggu' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ruangan_id`) REFERENCES `ruangan`(`id`) ON UPDATE no action ON DELETE cascade
);

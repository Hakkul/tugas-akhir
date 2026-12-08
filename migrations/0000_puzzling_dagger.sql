CREATE TABLE `ruangan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama_ruang` text NOT NULL,
	`kapasitas` integer NOT NULL,
	`fasilitas` text NOT NULL,
	`status` text DEFAULT 'tersedia' NOT NULL
);

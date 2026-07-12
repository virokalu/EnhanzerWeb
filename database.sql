IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

CREATE TABLE [Location_Details] (
    [Id] int NOT NULL IDENTITY,
    [Location_Code] nvarchar(max) NOT NULL,
    [Location_Name] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_Location_Details] PRIMARY KEY ([Id])
);
GO

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260712064005_InitialCreate', N'8.0.26');
GO

COMMIT;
GO


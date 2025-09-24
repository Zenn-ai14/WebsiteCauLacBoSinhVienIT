import { exec } from 'child_process';

export const backupDatabase = (req, res) => {
  exec('pg_dump -U user -d clbitdb -F c -b -v -f backup.dump', (error, stdout, stderr) => {
    if (error) return res.status(500).json({ message: 'Backup thất bại', error: stderr });
    res.json({ message: 'Backup thành công', stdout });
  });
};

export const restoreDatabase = (req, res) => {
  exec('pg_restore -U user -d clbitdb -v backup.dump', (error, stdout, stderr) => {
    if (error) return res.status(500).json({ message: 'Restore thất bại', error: stderr });
    res.json({ message: 'Restore thành công', stdout });
  });
};

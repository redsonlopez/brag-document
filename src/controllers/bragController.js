const db = require('../config/db');

// Listar todas as realizações (ordenadas da mais recente para a mais antiga)
exports.getAll = async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM achievements ORDER BY achieved_at DESC, id DESC'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    next(error);
  }
};

// Criar uma nova realização
exports.create = async (req, res, next) => {
  try {
    const { title, description, category, achieved_at } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Título e descrição são obrigatórios.' });
    }

    const query = `
      INSERT INTO achievements (title, description, category, achieved_at)
      VALUES ($1, $2, $3, COALESCE($4, CURRENT_DATE))
      RETURNING *
    `;
    const values = [
      title.trim(),
      description.trim(),
      category || 'Laboral',
      achieved_at || null
    ];

    const result = await db.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

// Atualizar uma realização existente
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, category, achieved_at } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Título e descrição são obrigatórios.' });
    }

    const query = `
      UPDATE achievements
      SET title = $1,
          description = $2,
          category = $3,
          achieved_at = $4,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *
    `;
    const values = [title.trim(), description.trim(), category, achieved_at, id];

    const result = await db.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Registro não encontrado.' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

// Remover uma realização
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM achievements WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Registro não encontrado.' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

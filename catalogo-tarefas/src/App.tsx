import { useState, useEffect } from 'react'

interface Tarefa {
  id: number;
  titulo: string;
  concluida: boolean;
  selecionada: boolean;
}
interface TarefaAPI {
  id: number;
  title: string;
  completed: boolean;
}

function App() {
  const [tarefas, setTarefas] = useState<Tarefa[]>([
    { id: 1, titulo: "Estudar React", concluida: false, selecionada: false },
    { id: 2, titulo: "Estudar TypeScript", concluida: false, selecionada: false },
    { id: 3, titulo: "Estudar HTML5 básico", concluida: true, selecionada: false },
    { id: 4, titulo: "Estudar CSS3 básico", concluida: true, selecionada: false }
  ]);

  const [novaTarefa, setNovaTarefa] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  
  const tarefasFiltradas = tarefas.filter(tarefa => tarefa.titulo.toLowerCase().includes(busca.toLowerCase()));

  useEffect(() => {
    async function fetchTarefas() {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos');
        if (!response.ok) {
          throw new Error('Erro ao buscar tarefas');
        }
        const data: TarefaAPI[] = await response.json();
        const tarefasConvertidas = data.map(tarefa => ({
          id: tarefa.id,
          titulo: tarefa.title,
          concluida: tarefa.completed,
          selecionada: false
        }));
        setTarefas(tarefasConvertidas);
      } catch (error) {
        console.error('Erro ao buscar tarefas:', error);
      } finally {
        setCarregando(false);
      }
    }

    fetchTarefas();


  },[]);

  return (
    <div className="container">
      <h1 className="titulo">Lista de Atividades</h1>
      
      <div className="form-tarefa">
        <div className="busca">
          <input type="text" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Localizar atividade" />
          <button>Buscar</button>
        </div>
        
        {mostrarFormulario && (
          <form>
          <input type="text" value={novaTarefa} onChange={(e) => setNovaTarefa(e.target.value)} placeholder="Nova atividade" />
          <button type="submit" onClick={(e) => {
            e.preventDefault();
            if (novaTarefa.trim() !== "") {
              const novaTarefaObj: Tarefa = {
                id: Date.now(),
                titulo: novaTarefa.trim(),
                concluida: false,
                selecionada: false
              };
              setTarefas([novaTarefaObj,...tarefas]);
              setNovaTarefa("");
              setMostrarFormulario(false);
            }
          }} >
            Adicionar
          </button>
          <button type="button" onClick={() => setMostrarFormulario(false)}>Cancelar
          </button>
          </form>
        )}

        <div className="acoes">
          <button onClick={() => setMostrarFormulario(true)}>
            Adicionar nova
          </button>
          <button onClick={() => {
            setTarefas(tarefas.filter(t => !t.selecionada));
          }} >
            Excluir selecionados
          </button>
          <button onClick={() => {
            setTarefas(tarefas.map(t => 
              t.selecionada ? { ...t, concluida: true, selecionada: false } : t
            ));
          }} >
            Concluir selecionados
          </button>
        </div>
      </div>

      <h2>Atividades Pendentes</h2>
      <ul className="lista-tarefas-pendentes">
        {tarefasFiltradas.filter(t => !t.concluida).map(tarefa => (
          <li key={tarefa.id}>
            <input type="checkbox" checked={tarefa.selecionada} onChange={() => {
              setTarefas(tarefas.map(t => 
                t.id === tarefa.id ? { ...t, selecionada: !t.selecionada } : t
              ));
            }} />
            {tarefa.titulo}
          </li>
        ))}
      </ul>

      <h2>Atividades Concluidas</h2>
      <ul className="lista-tarefas-concluidas">
        {tarefasFiltradas.filter(t => t.concluida).map(tarefa => (
          <li key={tarefa.id}>
            <input type="checkbox" checked={tarefa.selecionada} onChange={() => {
              setTarefas(tarefas.map(t => 
                t.id === tarefa.id ? { ...t, selecionada: !t.selecionada } : t
              ));
            }} />
            {tarefa.titulo}
          </li>
        ))}
      </ul>

      {carregando && <p>Carregando tarefas...</p>}

      
    </div>
  )
}

export default App
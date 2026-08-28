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
  ]);

  const [novaTarefa, setNovaTarefa] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  
  const tarefasFiltradas = tarefas.filter(tarefa => tarefa.titulo.toLowerCase().includes(busca.toLowerCase()));

  useEffect(() => {
    async function fetchTarefas() {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos');
        if (!response.ok) {
          throw new Error('Erro ao buscar tarefas');
        }
        const data: TarefaAPI[] = await response.json();
        const tarefasConvertidas = data.slice(0, 20).map(tarefa => ({
          id: tarefa.id,
          titulo: tarefa.title,
          concluida: tarefa.completed,
          selecionada: false
        }));
        setTarefas(tarefasConvertidas);
      } catch (error) {
        console.error('Erro ao buscar tarefas:', error);
        setErro('Erro ao buscar tarefas');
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
          <button type="submit" onClick={async (e) => {
            e.preventDefault();
            if (novaTarefa.trim() !== "") {
              const novaTarefaObj: Tarefa = {
                id: Date.now(),
                titulo: novaTarefa.trim(),
                concluida: false,
                selecionada: false
              };
              
              const response = await fetch('https://jsonplaceholder.typicode.com/todos', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  title: novaTarefaObj.titulo,
                  completed: false
                })
              });
              if (!response.ok) {
                throw new Error('Erro ao adicionar tarefa');
              }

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
          
          <button onClick={async () => {
            const tarefasSelecionadas = tarefas.filter(t => t.selecionada);
            for (const tarefa of tarefasSelecionadas) {
              const response = await fetch(`https://jsonplaceholder.typicode.com/todos/${tarefa.id}`, {
                method: 'DELETE'
              });
              if (!response.ok) {
                throw new Error('Erro ao excluir tarefa');
              }
            }
            setTarefas(tarefas.filter(t => !t.selecionada));
          }} >
            Excluir selecionados
          </button>

          <button onClick={async () => {
            const tarefasSelecionadas = tarefas.filter(t => t.selecionada);
            for (const tarefa of tarefasSelecionadas) {
              const response = await fetch(`https://jsonplaceholder.typicode.com/todos/${tarefa.id}`, {
                method: 'PATCH',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  completed: true
                })
              });
              if (!response.ok) {
                throw new Error('Erro ao concluir tarefa');
              }
            }
            setTarefas(tarefas.map(t => 
              t.selecionada ? { ...t, concluida: true, selecionada: false } : t
            ));
          }} >
            Concluir selecionados
          </button>

        </div>
      </div>

      {carregando && <p>Carregando tarefas...</p>}

      {erro && <p className="erro">{erro}</p>}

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

      
    </div>
  )
}

export default App
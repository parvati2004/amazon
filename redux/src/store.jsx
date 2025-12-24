 import {createStore} from "redux";

const ADD_TASK="task/add";

const DELETE_TASK="task/delete";


const initialState = {
  task: [],
  isLoading: false,

}
//reducer func
const taskReducer = (state = initialState,action) => {
  
    switch(action.type){
        case  ADD_TASK:
          return{
            ...state,
            task:[...state.task,action.payload],
          }

           case  DELETE_TASK:
            const updatedTasks = state.task.filter((curTask, index) => {
                return index !== action.payload;
            });
          return{
            ...state,task:updatedTasks,
          }
        default:
          return state;
    }
}

export default taskReducer;


//store
export const store = createStore(taskReducer);
console.log(store)
console.log("Initial State:", store.getState());

//what is action creater 

 const addTask=(data)=>{
    return ({type:ADD_TASK,payload:data})

 }

 
 const deleteTask=(id)=>{
    return ({type:ADD_TASK,payload:id})

 }

 store.dispatch(addTask("by thapa technical"))
 console.log("updated state:", store.getState());

 store.dispatch(addTask("by thapa technical"))
 console.log("updated state:", store.getState());

 store.dispatch({type:DELETE_TASK,payload:1})
 console.log("State delete", store.getState());

  store.dispatch(deleteTask(0))
 console.log("State delete", store.getState());

 
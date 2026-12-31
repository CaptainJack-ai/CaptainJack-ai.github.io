---
{"title": "数据结构03：共享栈的设计（ShareStack）", "date": "2024-12-10", "category": "早期归档", "path": "/2024/12/10/数据结构03：共享栈的设计（ShareStack）/", "summary": "用 C++ 实现两个从数组两端向中间生长的栈，让它们共用剩余空间。"}
---

源代码：
```cpp
# include<iostream>
# define MAXSIZE 10
using namespace std;

typedef int SElemType;//栈中元素类型

//1.共享栈的结构定义

typedef struct StackNode
{
	SElemType data[MAXSIZE];

	int top1;//Stack1的栈顶指针

	int top2;//Stack2的栈顶指针

}DoubleStack;

//用 DoubleStack 来代替 struct StackNode

//共享栈的初始化操作

void InitStack(DoubleStack* s)

{

	s->top1 = -1; // 初始化一号栈的栈顶指针

	s->top2 = MAXSIZE; // 初始化二号栈的栈顶指针

}

//2.共享栈的入栈操作

//ps:要传入栈的结构体指针，即&s，以及要入栈的元素，要入栈的栈号

bool Push(DoubleStack * s, SElemType e,int stacknumber)

{

//[1]判断两个栈是否栈满

	if (s->top1 + 1 == s->top2){

		printf("栈满！\n");

		return false;
	}

//[2]若给一号栈入栈，进行一号栈的入栈操作

	if(stacknumber == 1){

	//<1>栈顶指针后移

		s->top1++;

	//<2>为当前栈顶空间赋值

		s->data[s->top1] = e;

	//两步可以合并为一步：
	//s->data[++s->top1];先移动栈顶指针，再赋值

		return true;
}

//[3]若给二号栈入栈，进行二号栈的入栈操作

else if (stacknumber == 2){

	//<1>栈顶指针前移

		s->top2--;

	//<2>为当前栈顶空间赋值

		s->data[s->top2] = e;

	//两步可以合并为一步：

	//s->data[--s->top2];先移动栈顶指针，再赋值

		return true;
}

else{

	return false;//错误的栈编号！
}
}

//3.共享栈的出栈Pop操作

bool Pop(DoubleStack* s,SElemType* e,int stacknumber){

	if(stacknumber == 1)
		{

	//a.如果栈为空，则返回false
		if (s->top1 == -1){
			printf("栈空！\n");
			return false;
		}

	//b.将当前栈顶原色赋值给e

	*e = s->data[s->top1];
	s->top1--;
	//这一步也可以合并为一步:
	//*e = s->data[s->top1--];
}

  

else if(stacknumber == 2){

//a.如果栈为空，则返回false
	if (s->top2 == MAXSIZE){

		printf("栈空！\n");
		return false;
	}

//b.将当前栈顶原色赋值给e

	*e = s->data[s->top2];
	s->top2++;
	//这一步也可以合并为一步:
	//*e = s->data[s->top2++];
}

	else{
		return false;//输入了错误的栈编号
	}

	return true;

}

int main()

{
	DoubleStack s1; // 声明一个共享栈

	InitStack(&s1); // 初始化共享栈

	cout<<"请输入是s1的数据"<<endl;
	for(int i = 0;i<5;i++){
	SElemType a=0;
	cin>>a;
	Push(&s1, a, 1);

}

	cout<<"请输入是s2的数据"<<endl;

	for(int i = 0;i<6;i++){

		SElemType b=0;
		cin>>b;
		Push(&s1, b, 2);
	}

	SElemType e;

	Pop(&s1, &e, 1);
	printf("栈1出栈元素：%d\n", e);

	Pop(&s1, &e, 2);
	printf("栈2出栈元素：%d\n", e);
	
	return 0;

}
```
待完善